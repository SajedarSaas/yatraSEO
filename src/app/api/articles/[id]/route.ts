import { NextRequest, NextResponse } from "next/server";
import { marked } from "marked";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { regenerateArticleWithFeedback } from "@/lib/article-pipeline";

const patchSchema = z.object({
  title: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  contentMarkdown: z.string().optional(),
  coverImageAlt: z.string().optional(),
  status: z.enum(["ready", "approved", "rejected"]).optional(),
});

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const article = await prisma.article.findUnique({
      where: { id },
      include: {
        project: true,
        topic: true,
        internalLinks: true,
        versions: { orderBy: { version: "desc" } },
      },
    });

    if (!article || article.project.userId !== user.id) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    return NextResponse.json({ article });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 500 });
  }
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const existing = await prisma.article.findUnique({
      where: { id },
      include: { project: true },
    });
    if (!existing || existing.project.userId !== user.id) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    const body = await req.json();

    if (body.action === "regenerate" && typeof body.feedback === "string") {
      const regenerated = await regenerateArticleWithFeedback(id, user.id, body.feedback);
      return NextResponse.json({ article: regenerated });
    }

    const data = patchSchema.parse(body);
    let contentHtml = existing.contentHtml;
    let wordCount = existing.wordCount;

    if (typeof data.contentMarkdown === "string") {
      contentHtml = await marked.parse(data.contentMarkdown);
      wordCount = data.contentMarkdown.replace(/[#*`>\-|]/g, " ").split(/\s+/).filter(Boolean).length;
    }

    const updated = await prisma.article.update({
      where: { id },
      data: {
        ...data,
        contentHtml,
        wordCount,
      },
    });

    return NextResponse.json({ article: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Invalid request";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 400 });
  }
}
