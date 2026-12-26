import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateArticleFromTopic } from "@/lib/article-pipeline";

const createSchema = z.object({
  topicId: z.string().min(1),
  wordCount: z.number().int().min(1500).max(4000).optional(),
});

export async function GET() {
  try {
    const user = await requireUser();
    const project = await prisma.project.findUnique({ where: { userId: user.id } });
    if (!project) {
      return NextResponse.json({ articles: [], jobs: [] });
    }

    const [articles, jobs] = await Promise.all([
      prisma.article.findMany({
        where: { projectId: project.id },
        orderBy: { createdAt: "desc" },
        include: {
          topic: true,
          internalLinks: true,
        },
      }),
      prisma.job.findMany({
        where: { projectId: project.id },
        orderBy: { createdAt: "desc" },
        take: 30,
      }),
    ]);

    return NextResponse.json({ articles, jobs });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const project = await prisma.project.findUnique({ where: { userId: user.id } });
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const body = await req.json();
    const { topicId, wordCount } = createSchema.parse(body);

    const article = await generateArticleFromTopic({
      projectId: project.id,
      topicId,
      userId: user.id,
      targetWordCount: wordCount,
    });

    return NextResponse.json({ article });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to generate article";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 400 });
  }
}
