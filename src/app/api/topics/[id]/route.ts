import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const patchSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  mainKeyword: z.string().min(2).max(120).optional(),
  type: z.enum(["guide", "list", "comparison"]).optional(),
  status: z.enum(["suggested", "approved", "declined", "writing", "done"]).optional(),
});

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const project = await prisma.project.findUnique({ where: { userId: user.id } });
    if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

    const data = patchSchema.parse(await req.json());
    const existing = await prisma.topic.findFirst({ where: { id, projectId: project.id } });
    if (!existing) return NextResponse.json({ error: "Topic not found" }, { status: 404 });

    const updated = await prisma.topic.update({
      where: { id },
      data,
    });

    return NextResponse.json({ topic: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Invalid request";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 400 });
  }
}

export async function DELETE(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const project = await prisma.project.findUnique({ where: { userId: user.id } });
    if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

    await prisma.topic.deleteMany({ where: { id, projectId: project.id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 500 });
  }
}
