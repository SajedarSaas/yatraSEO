import { prisma } from "./prisma";
import { decryptSecret, signWebhookPayload } from "./crypto";
import { validatePublicUrl } from "./ssrf";
import { sendNotificationOnce } from "./email";

export async function testWordPressConnection(siteUrl: string, username: string, appPassword: string) {
  const parsed = await validatePublicUrl(siteUrl);
  const base = parsed.origin;
  const auth = Buffer.from(`${username}:${appPassword}`).toString("base64");

  const res = await fetch(`${base}/wp-json/wp/v2/users/me`, {
    method: "GET",
    headers: {
      Authorization: `Basic ${auth}`,
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(10000),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`WordPress returned ${res.status}: ${text.slice(0, 200)}`);
  }

  const user = await res.json();
  return { ok: true, wpUser: user.name || user.slug || username, siteUrl: base };
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 500 * Math.pow(2, attempt - 1)));
      }
    }
  }
  throw lastErr;
}

export async function publishArticleToIntegrations(articleId: string, userId: string) {
  const article = await prisma.article.findUnique({
    where: { id: articleId },
    include: {
      project: {
        include: {
          user: true,
          integrations: { where: { enabled: true } },
        },
      },
    },
  });

  if (!article || article.project.userId !== userId) {
    throw new Error("Article not found");
  }

  const integrations = article.project.integrations;
  if (integrations.length === 0) {
    throw new Error("No enabled CMS or Webhook integration found. Configure one in Integrations.");
  }

  const results: Array<{ type: string; url?: string; postId?: string }> = [];

  try {
    for (const integration of integrations) {
      if (integration.type === "wordpress") {
        const parsed = await validatePublicUrl(integration.wpSiteUrl);
        const appPassword = decryptSecret(integration.wpAppPasswordEnc);
        const auth = Buffer.from(`${integration.wpUsername}:${appPassword}`).toString("base64");

        // Idempotent: update existing post if externalPostId is already saved (FR-22)
        const endpoint = article.externalPostId
          ? `${parsed.origin}/wp-json/wp/v2/posts/${article.externalPostId}`
          : `${parsed.origin}/wp-json/wp/v2/posts`;

        const metaFields: Record<string, string> = {};
        if (integration.wpSeoPlugin === "yoast") {
          metaFields._yoast_wpseo_title = article.metaTitle || article.title;
          metaFields._yoast_wpseo_metadesc = article.metaDescription;
        } else if (integration.wpSeoPlugin === "rankmath") {
          metaFields.rank_math_title = article.metaTitle || article.title;
          metaFields.rank_math_description = article.metaDescription;
        }

        const wpBody = {
          title: article.title,
          content: article.contentHtml || article.contentMarkdown,
          slug: article.slug,
          status: integration.wpDefaultStatus === "publish" ? "publish" : "draft",
          excerpt: article.metaDescription,
          meta: metaFields,
        };

        const wpData = await withRetry(async () => {
          const res = await fetch(endpoint, {
            method: "POST",
            headers: {
              Authorization: `Basic ${auth}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(wpBody),
            signal: AbortSignal.timeout(15000),
          });
          if (!res.ok) {
            const txt = await res.text().catch(() => "");
            throw new Error(`WordPress publish error (${res.status}): ${txt.slice(0, 200)}`);
          }
          return res.json();
        });

        results.push({
          type: "wordpress",
          url: String(wpData.link || ""),
          postId: String(wpData.id || ""),
        });
      }

      if (integration.type === "webhook") {
        const parsed = await validatePublicUrl(integration.webhookUrl);
        const secret = decryptSecret(integration.webhookSecretEnc) || "yatraseo-webhook";

        const payload = JSON.stringify({
          event: "article.published",
          idempotencyKey: article.id,
          article: {
            id: article.id,
            title: article.title,
            slug: article.slug,
            metaTitle: article.metaTitle,
            metaDescription: article.metaDescription,
            contentMarkdown: article.contentMarkdown,
            contentHtml: article.contentHtml,
            coverImageUrl: article.coverImageUrl,
            coverImageAlt: article.coverImageAlt,
            wordCount: article.wordCount,
          },
          timestamp: new Date().toISOString(),
        });

        const signature = signWebhookPayload(payload, secret);

        await withRetry(async () => {
          const res = await fetch(parsed.toString(), {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-YatraSEO-Signature": `sha256=${signature}`,
            },
            body: payload,
            signal: AbortSignal.timeout(10000),
          });
          if (!res.ok) {
            throw new Error(`Webhook returned HTTP ${res.status}`);
          }
        });

        results.push({
          type: "webhook",
          url: parsed.toString(),
        });
      }
    }

    const wpRes = results.find((r) => r.type === "wordpress");
    const liveUrl = wpRes?.url || results[0]?.url || "";

    const updated = await prisma.article.update({
      where: { id: article.id },
      data: {
        status: "published",
        publishedUrl: liveUrl,
        externalPostId: wpRes?.postId || article.externalPostId,
        publishedAt: new Date(),
      },
    });

    await sendNotificationOnce({
      userId,
      email: article.project.user.email,
      eventType: "published",
      referenceId: article.id,
      subject: `Published: ${article.title}`,
      html: `<p>Your article <strong>${article.title}</strong> has been published.</p><p>Live URL: <a href="${liveUrl}">${liveUrl}</a></p>`,
    }).catch(() => {});

    return { article: updated, results };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : "Publishing failed";
    await sendNotificationOnce({
      userId,
      email: article.project.user.email,
      eventType: "publish_failed",
      referenceId: `${article.id}_${new Date().toISOString().slice(0, 13)}`,
      subject: `Publish failed: ${article.title}`,
      html: `<p>Publishing <strong>${article.title}</strong> failed:</p><pre>${errMsg}</pre>`,
    }).catch(() => {});
    throw err;
  }
}
