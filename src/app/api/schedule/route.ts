import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  enabled: z.boolean(),
  autoPublish: z.boolean(),
  daysOfWeek: z.array(z.enum(["mon", "tue", "wed", "thu", "fri", "sat", "sun"])).min(1),
  timezone: z.string().min(1),
  articlesPerWeek: z.number().int().min(1).max(14),
});

export async function GET() {
  try {
    const user = await requireUser();
    const project = await prisma.project.findUnique({
      where: { userId: user.id },
      include: { schedule: true },
    });
    return NextResponse.json({ schedule: project?.schedule || null });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireUser();
    const project = await prisma.project.findUnique({ where: { userId: user.id } });
    if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

    const data = schema.parse(await req.json());
    const schedule = await prisma.schedule.upsert({
      where: { projectId: project.id },
      update: {
        enabled: data.enabled,
        autoPublish: data.autoPublish,
        daysOfWeek: JSON.stringify(data.daysOfWeek),
        timezone: data.timezone,
        articlesPerWeek: data.articlesPerWeek,
      },
      create: {
        projectId: project.id,
        enabled: data.enabled,
        autoPublish: data.autoPublish,
        daysOfWeek: JSON.stringify(data.daysOfWeek),
        timezone: data.timezone,
        articlesPerWeek: data.articlesPerWeek,
      },
    });
    return NextResponse.json({ schedule });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Invalid request";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 400 });
  }
}
