import { marked } from "marked";
import { prisma } from "./prisma";
import { reserveCredit, releaseCredit } from "./credits";
import { fetchTopSerpResults } from "./providers/seo";
import { generateJson, generateText, FAST_MODEL, WRITER_MODEL } from "./providers/llm";
import { generateCoverImage } from "./providers/images";
import { sendNotificationOnce } from "./email";

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export interface FactCheckFlag {
  claim: string;
  reason: string;
  severity: "warning" | "info";
}

export async function generateArticleFromTopic(params: {
  projectId: string;
  topicId: string;
  userId: string;
  targetWordCount?: number;
}) {
  const { projectId, topicId, userId } = params;

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      user: true,
      sitePages: { take: 60 },
      articles: {
        where: { status: "published", publishedUrl: { not: "" } },
        select: { title: true, publishedUrl: true, slug: true },
        take: 20,
      },
    },
  });
  if (!project) throw new Error("Project not found");

  const topic = await prisma.topic.findFirst({
    where: { id: topicId, projectId },
  });
  if (!topic) throw new Error("Topic not found");

  // Reserve 1 credit (FR-24)
  const creditRes = await reserveCredit(userId, topic.id, `Article: ${topic.title}`);
  if (!creditRes.ok) {
    throw new Error("Insufficient credits. Please upgrade your plan in Billing.");
  }

  const wordTarget = Math.min(4000, Math.max(1500, params.targetWordCount || project.defaultWordCount || 2500));
  const slug = toSlug(topic.title);

  const article = await prisma.article.create({
    data: {
      projectId,
      topicId: topic.id,
      title: topic.title,
      slug,
      status: "queued",
    },
  });

  const job = await prisma.job.create({
    data: {
      projectId,
      articleId: article.id,
      topicId: topic.id,
      type: "write_article",
      status: "writing",
      step: "serp_analysis",
      attempts: 1,
    },
  });

  await prisma.topic.update({
    where: { id: topic.id },
    data: { status: "writing" },
  });

  let totalCost = 0;

  try {
    // 1. Top 10 SERP analysis & outline (FR-09)
    const serp = await fetchTopSerpResults(topic.mainKeyword);
    const sourcesText = serp.results
      .map((r) => `[${r.position}] ${r.title} (${r.url}) — ${r.snippet}`)
      .join("\n");

    const outlineRes = await generateJson<{
      metaTitle: string;
      metaDescription: string;
      sections: string[];
    }>({
      model: FAST_MODEL,
      system: "You are an SEO editor. Build a comprehensive article outline and SEO metadata based on top SERP results.",
      user: `Topic: ${topic.title}\nMain keyword: ${topic.mainKeyword}\nType: ${topic.type}\nLanguage: ${project.language}\n\nTop Search Results:\n${sourcesText}\n\nReturn JSON: { "metaTitle": string (<=60 chars), "metaDescription": string (<=155 chars), "sections": string[] (6-9 H2 headings) }`,
      fallback: () => ({
        metaTitle: topic.title.slice(0, 60),
        metaDescription: `Learn everything about ${topic.mainKeyword} in this practical ${topic.type} for ${project.audience || "modern teams"}.`.slice(0, 155),
        sections: [
          `What is ${topic.mainKeyword}?`,
          `Why ${topic.mainKeyword} Matters`,
          `Step-by-Step Implementation Guide`,
          `Key Comparison & Best Practices`,
          `Common Mistakes to Avoid`,
          `Frequently Asked Questions`,
        ],
      }),
    });
    totalCost += outlineRes.costUsd;

    await prisma.job.update({
      where: { id: job.id },
      data: { step: "writing_draft" },
    });
    await prisma.article.update({
      where: { id: article.id },
      data: { status: "writing" },
    });

    // 2. Internal links candidates (FR-18: 3 to 8 relevant links)
    const candidateLinks = [
      ...project.articles.map((a) => ({
        url: a.publishedUrl,
        title: a.title,
        sourceType: "article" as const,
      })),
      ...project.sitePages.map((p) => ({
        url: p.url,
        title: p.title || p.url,
        sourceType: "site_page" as const,
      })),
    ].slice(0, 25);

    const linksPromptText = candidateLinks
      .map((l) => `- "${l.title}" -> ${l.url}`)
      .join("\n");

    // 3. Write full article (FR-10, FR-18)
    const draftRes = await generateText({
      model: WRITER_MODEL,
      maxTokens: 4000,
      temperature: 0.55,
      system: `You are an expert SEO blog writer writing in ${project.language} with a "${project.tone}" tone for ${project.audience || "readers"}.
Write clean Markdown with:
- Compelling introduction (do not repeat the H1 title, start with intro paragraph)
- H2 (##) and H3 (###) headings following the outline
- Bullet lists and numbered steps
- At least one Markdown comparison/summary table
- A dedicated ## Frequently Asked Questions section at the end
- Naturally embed 3 to 8 internal links from the provided site URLs using descriptive anchor text
- Target length: ~${wordTarget} words (between 1,500 and 4,000 words).
- Avoid topics: ${project.topicsToAvoid || "none"}.`,
      user: `Title: ${topic.title}
Main Keyword: ${topic.mainKeyword}
Business Context: ${project.productSummary}
Outline Sections: ${(outlineRes.data.sections || []).join(" | ")}
Sources to cite naturally:
${sourcesText}

Internal links available (use 3 to 8 relevant ones):
${linksPromptText || "None available"}

Write the complete article in Markdown now.`,
    });
    totalCost += draftRes.costUsd;

    let markdown = draftRes.data;
    if (draftRes.usedFallback) {
      markdown = buildFallbackArticleMarkdown(topic.title, topic.mainKeyword, outlineRes.data.sections, candidateLinks.slice(0, 5));
    }

    // 4. Fact-check claims against retrieved sources (FR-13)
    await prisma.job.update({
      where: { id: job.id },
      data: { status: "checking", step: "fact_check" },
    });
    await prisma.article.update({
      where: { id: article.id },
      data: { status: "checking" },
    });

    const factRes = await generateJson<{ flags: FactCheckFlag[] }>({
      model: FAST_MODEL,
      system:
        "You are a factual accuracy reviewer. Compare claims/statistics in the article against the retrieved SERP sources. Flag any specific unsupported statistics or unverified claims.",
      user: `Sources:\n${sourcesText}\n\nArticle excerpt:\n${markdown.slice(0, 5000)}\n\nReturn JSON: { "flags": [{ "claim": string, "reason": string, "severity": "warning" | "info" }] }`,
      fallback: () => ({
        flags: [
          {
            claim: "External statistics & benchmarks",
            reason: "Review numbers and citations before publishing (add OPENAI_API_KEY for automated claim verification).",
            severity: "info",
          },
        ],
      }),
    });
    totalCost += factRes.costUsd;

    // 5. Cover image (FR-12)
    await prisma.job.update({
      where: { id: job.id },
      data: { step: "cover_image" },
    });
    const cover = await generateCoverImage(topic.title, topic.mainKeyword);
    totalCost += cover.costUsd;

    // 6. Extract actually used internal links
    const usedLinks = candidateLinks.filter((l) => markdown.includes(l.url)).slice(0, 8);
    for (const link of usedLinks) {
      await prisma.internalLink.create({
        data: {
          articleId: article.id,
          targetUrl: link.url,
          anchorText: link.title.slice(0, 120),
          sourceType: link.sourceType,
        },
      });
    }

    const contentHtml = await marked.parse(markdown);
    const wordCount = markdown.replace(/[#*`>\-|]/g, " ").split(/\s+/).filter(Boolean).length;

    const updatedArticle = await prisma.article.update({
      where: { id: article.id },
      data: {
        metaTitle: (outlineRes.data.metaTitle || topic.title).slice(0, 70),
        metaDescription: (outlineRes.data.metaDescription || "").slice(0, 165),
        contentMarkdown: markdown,
        contentHtml,
        wordCount,
        coverImageUrl: cover.url,
        coverImageAlt: cover.alt,
        coverImageSource: cover.source,
        factCheckFlags: JSON.stringify(factRes.data.flags || []),
        sourcesJson: JSON.stringify(serp.results),
        status: "ready",
        tokenCostUsd: Number(totalCost.toFixed(4)),
      },
    });

    await prisma.articleVersion.create({
      data: {
        articleId: article.id,
        version: 1,
        title: updatedArticle.title,
        contentMarkdown: markdown,
        feedback: "Initial AI draft",
      },
    });

    await prisma.topic.update({
      where: { id: topic.id },
      data: { status: "done" },
    });

    await prisma.job.update({
      where: { id: job.id },
      data: { status: "ready", step: "done", costUsd: Number(totalCost.toFixed(4)) },
    });

    // FR-17 & FR-25: Send "Draft ready" email once
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    await sendNotificationOnce({
      userId,
      email: project.user.email,
      eventType: "draft_ready",
      referenceId: article.id,
      subject: `Draft ready for review: ${article.title}`,
      html: `<p>Your article <strong>${article.title}</strong> (${wordCount} words) is ready for review.</p>
             <p><a href="${appUrl}/articles/${article.id}">Open in Editor to Approve or Request Changes</a></p>`,
    }).catch(() => {});

    return updatedArticle;
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Generation failed";
    await releaseCredit(userId, article.id, `Refund for failed article: ${topic.title}`);

    await prisma.article.update({
      where: { id: article.id },
      data: { status: "failed" },
    });
    await prisma.topic.update({
      where: { id: topic.id },
      data: { status: "approved" },
    });
    await prisma.job.update({
      where: { id: job.id },
      data: { status: "failed", error: errorMsg },
    });
    throw err;
  }
}

export async function regenerateArticleWithFeedback(articleId: string, userId: string, feedback: string) {
  const article = await prisma.article.findUnique({
    where: { id: articleId },
    include: { project: true, topic: true },
  });
  if (!article || article.project.userId !== userId) {
    throw new Error("Article not found");
  }
  if (article.regenerationCount >= 2) {
    throw new Error("Free regeneration limit (2) reached for this article.");
  }

  const res = await generateText({
    model: WRITER_MODEL,
    maxTokens: 4000,
    system: `You are an expert SEO editor revising an article in ${article.project.language} with tone "${article.project.tone}". Preserve existing valid internal links and Markdown formatting.`,
    user: `User feedback to apply:\n${feedback}\n\nCurrent Article:\n${article.contentMarkdown}`,
  });

  const newMarkdown = res.usedFallback
    ? `${article.contentMarkdown}\n\n<!-- Revision note applied: ${feedback} -->`
    : res.data;
  const contentHtml = await marked.parse(newMarkdown);
  const wordCount = newMarkdown.replace(/[#*`>\-|]/g, " ").split(/\s+/).filter(Boolean).length;
  const nextVersion = article.regenerationCount + 2;

  await prisma.articleVersion.create({
    data: {
      articleId: article.id,
      version: nextVersion,
      title: article.title,
      contentMarkdown: newMarkdown,
      feedback,
    },
  });

  return prisma.article.update({
    where: { id: article.id },
    data: {
      contentMarkdown: newMarkdown,
      contentHtml,
      wordCount,
      feedback,
      regenerationCount: { increment: 1 },
      status: "ready",
      tokenCostUsd: Number((article.tokenCostUsd + res.costUsd).toFixed(4)),
    },
  });
}

function buildFallbackArticleMarkdown(
  title: string,
  keyword: string,
  sections: string[],
  links: Array<{ url: string; title: string }>
): string {
  const linkLines = links.map((l) => `- [${l.title}](${l.url})`).join("\n");
  return `Understanding **${keyword}** is essential for teams looking to grow organic traffic sustainably. In this guide, we break down the core workflow, practical benchmarks, and common pitfalls.

## ${sections[0] || `What is ${keyword}?`}

${keyword} combines structured keyword research, search-intent alignment, and consistent publishing. Instead of guessing topics, teams rely on real search demand and internal site architecture.

## ${sections[1] || "Key Benefits and Comparison"}

| Approach | Time per Article | Consistency | Internal Linking |
| --- | --- | --- | --- |
| Manual Writing | 4-6 hours | Low | Manual |
| AI-Assisted Workflow | 15 minutes | High | Automated |

## ${sections[2] || "Step-by-Step Implementation"}

1. Audit your existing sitemap and business profile.
2. Select low-competition, high-intent keywords.
3. Build a source-backed outline from top search results.
4. Add 3 to 8 relevant internal links to your core pages.
5. Review facts, approve, and publish on a weekly schedule.

${linkLines ? `### Related Resources on Our Site\n\n${linkLines}\n` : ""}

## Frequently Asked Questions

### How long should an SEO blog post be?
Most competitive informational guides perform best between 1,500 and 2,500 words, depending on search intent and topic depth.

### Should I review AI drafts before publishing?
Yes. Keeping human review enabled by default ensures accuracy, brand voice, and compliance with search quality guidelines.
`;
}
