import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateContentPlanForProject } from "@/lib/content-plan";

const createTopicSchema = z.object({
  title: z.string().min(3).max(200),
  mainKeyword: z.string().min(2).max(120),
  type: z.enum(["guide", "list", "comparison"]).default("guide"),
});

export async function GET() {
  try {
    const user = await requireUser();
    const project = await prisma.project.findUnique({ where: { userId: user.id } });
    if (!project) {
      return NextResponse.json({ topics: [], keywords: [] });
    }

    const [topics, keywords] = await Promise.all([
      prisma.topic.findMany({
        where: { projectId: project.id },
        orderBy: [{ position: "asc" }, { createdAt: "desc" }],
      }),
      prisma.keyword.findMany({
        where: { projectId: project.id },
        orderBy: { volume: "desc" },
        take: 100,
      }),
    ]);

    return NextResponse.json({ topics, keywords });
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
      return NextResponse.json({ error: "Create a project first" }, { status: 400 });
    }

    const body = await req.json();

    if (body.action === "generate") {
      const result = await generateContentPlanForProject(project.id, 20);
      return NextResponse.json(result);
    }

    if (body.action === "reorder" && Array.isArray(body.orderedIds)) {
      await prisma.$transaction(
        body.orderedIds.map((id: string, idx: number) =>
          prisma.topic.updateMany({
            where: { id, projectId: project.id },
            data: { position: idx },
          })
        )
      );
      return NextResponse.json({ ok: true });
    }

    if (body.action === "approve_all") {
      await prisma.topic.updateMany({
        where: { projectId: project.id, status: "suggested" },
        data: { status: "approved" },
      });
      return NextResponse.json({ ok: true });
    }

    const parsed = createTopicSchema.parse(body);
    const maxPos = await prisma.topic.aggregate({
      where: { projectId: project.id },
      _max: { position: true },
    });

    const topic = await prisma.topic.create({
      data: {
        projectId: project.id,
        title: parsed.title,
        mainKeyword: parsed.mainKeyword,
        type: parsed.type,
        status: "approved", // Custom topics added by user are approved by default
        position: (maxPos._max.position ?? -1) + 1,
        intent: "informational",
      },
    });

    return NextResponse.json({ topic });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Invalid request";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 400 });
  }
}
