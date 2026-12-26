import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { encryptSecret } from "@/lib/crypto";
import { validatePublicUrl } from "@/lib/ssrf";

const saveSchema = z.object({
  type: z.enum(["wordpress", "webhook"]),
  enabled: z.boolean().default(true),
  wpSiteUrl: z.string().optional(),
  wpUsername: z.string().optional(),
  wpAppPassword: z.string().optional(),
  wpDefaultStatus: z.enum(["draft", "publish"]).optional(),
  wpCategory: z.string().optional(),
  wpSeoPlugin: z.enum(["yoast", "rankmath", "none"]).optional(),
  webhookUrl: z.string().optional(),
  webhookSecret: z.string().optional(),
});

export async function GET() {
  try {
    const user = await requireUser();
    const project = await prisma.project.findUnique({ where: { userId: user.id } });
    if (!project) return NextResponse.json({ integrations: [] });

    const list = await prisma.integration.findMany({ where: { projectId: project.id } });
    const sanitized = list.map((i) => ({
      id: i.id,
      type: i.type,
      enabled: i.enabled,
      wpSiteUrl: i.wpSiteUrl,
      wpUsername: i.wpUsername,
      hasWpPassword: Boolean(i.wpAppPasswordEnc),
      wpDefaultStatus: i.wpDefaultStatus,
      wpCategory: i.wpCategory,
      wpSeoPlugin: i.wpSeoPlugin,
      webhookUrl: i.webhookUrl,
      hasWebhookSecret: Boolean(i.webhookSecretEnc),
    }));
    return NextResponse.json({ integrations: sanitized });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const project = await prisma.project.findUnique({ where: { userId: user.id } });
    if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

    const data = saveSchema.parse(await req.json());

    if (data.type === "wordpress" && data.wpSiteUrl) {
      await validatePublicUrl(data.wpSiteUrl);
    }
    if (data.type === "webhook" && data.webhookUrl) {
      await validatePublicUrl(data.webhookUrl);
    }

    const existing = await prisma.integration.findUnique({
      where: { projectId_type: { projectId: project.id, type: data.type } },
    });

    const saved = await prisma.integration.upsert({
      where: { projectId_type: { projectId: project.id, type: data.type } },
      update: {
        enabled: data.enabled,
        wpSiteUrl: data.wpSiteUrl ?? existing?.wpSiteUrl ?? "",
        wpUsername: data.wpUsername ?? existing?.wpUsername ?? "",
        wpAppPasswordEnc: data.wpAppPassword ? encryptSecret(data.wpAppPassword) : existing?.wpAppPasswordEnc ?? "",
        wpDefaultStatus: data.wpDefaultStatus ?? existing?.wpDefaultStatus ?? "draft",
        wpCategory: data.wpCategory ?? existing?.wpCategory ?? "",
        wpSeoPlugin: data.wpSeoPlugin ?? existing?.wpSeoPlugin ?? "yoast",
        webhookUrl: data.webhookUrl ?? existing?.webhookUrl ?? "",
        webhookSecretEnc: data.webhookSecret ? encryptSecret(data.webhookSecret) : existing?.webhookSecretEnc ?? "",
      },
      create: {
        projectId: project.id,
        type: data.type,
        enabled: data.enabled,
        wpSiteUrl: data.wpSiteUrl ?? "",
        wpUsername: data.wpUsername ?? "",
        wpAppPasswordEnc: data.wpAppPassword ? encryptSecret(data.wpAppPassword) : "",
        wpDefaultStatus: data.wpDefaultStatus ?? "draft",
        wpCategory: data.wpCategory ?? "",
        wpSeoPlugin: data.wpSeoPlugin ?? "yoast",
        webhookUrl: data.webhookUrl ?? "",
        webhookSecretEnc: data.webhookSecret ? encryptSecret(data.webhookSecret) : "",
      },
    });

    return NextResponse.json({ ok: true, id: saved.id });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Invalid request";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 400 });
  }
}
