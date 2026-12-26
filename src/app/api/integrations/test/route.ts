import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { decryptSecret, signWebhookPayload } from "@/lib/crypto";
import { testWordPressConnection } from "@/lib/publishing";
import { validatePublicUrl } from "@/lib/ssrf";

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const project = await prisma.project.findUnique({ where: { userId: user.id } });
    if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

    const body = await req.json();

    if (body.type === "wordpress") {
      const saved = await prisma.integration.findUnique({
        where: { projectId_type: { projectId: project.id, type: "wordpress" } },
      });
      const siteUrl = body.wpSiteUrl || saved?.wpSiteUrl;
      const username = body.wpUsername || saved?.wpUsername;
      const password = body.wpAppPassword || (saved?.wpAppPasswordEnc ? decryptSecret(saved.wpAppPasswordEnc) : "");

      if (!siteUrl || !username || !password) {
        return NextResponse.json({ error: "Enter Site URL, Username, and Application Password" }, { status: 400 });
      }
      const res = await testWordPressConnection(siteUrl, username, password);
      return NextResponse.json(res);
    }

    if (body.type === "webhook") {
      const saved = await prisma.integration.findUnique({
        where: { projectId_type: { projectId: project.id, type: "webhook" } },
      });
      const webhookUrl = body.webhookUrl || saved?.webhookUrl;
      const secret = body.webhookSecret || (saved?.webhookSecretEnc ? decryptSecret(saved.webhookSecretEnc) : "test-secret");
      if (!webhookUrl) {
        return NextResponse.json({ error: "Enter Webhook URL" }, { status: 400 });
      }
      const parsed = await validatePublicUrl(webhookUrl);
      const payload = JSON.stringify({ event: "webhook.test", project: project.domain, timestamp: new Date().toISOString() });
      const sig = signWebhookPayload(payload, secret);

      const res = await fetch(parsed.toString(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-YatraSEO-Signature": `sha256=${sig}`,
        },
        body: payload,
        signal: AbortSignal.timeout(8000),
      });

      if (!res.ok) {
        return NextResponse.json({ error: `Webhook returned HTTP ${res.status}` }, { status: 400 });
      }
      return NextResponse.json({ ok: true, status: res.status });
    }

    return NextResponse.json({ error: "Unknown integration type" }, { status: 400 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Test failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
