import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateArticleFromTopic } from "@/lib/article-pipeline";
import { publishArticleToIntegrations } from "@/lib/publishing";
import { refillContentPlanIfNeeded } from "@/lib/content-plan";

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  const expected = process.env.CRON_SECRET || "dev-cron-secret-change-in-production";
  if (authHeader !== `Bearer ${expected}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const activeSchedules = await prisma.schedule.findMany({
    where: { enabled: true },
    include: { project: true },
  });

  const processed: Array<{ projectId: string; status: string }> = [];

  for (const sched of activeSchedules) {
    try {
      await refillContentPlanIfNeeded(sched.projectId);

      const nextTopic = await prisma.topic.findFirst({
        where: { projectId: sched.projectId, status: "approved" },
        orderBy: { position: "asc" },
      });

      if (!nextTopic) {
        processed.push({ projectId: sched.projectId, status: "no_approved_topics" });
        continue;
      }

      const article = await generateArticleFromTopic({
        projectId: sched.projectId,
        topicId: nextTopic.id,
        userId: sched.project.userId,
      });

      if (sched.autoPublish) {
        await publishArticleToIntegrations(article.id, sched.project.userId).catch(() => {});
      }

      await prisma.schedule.update({
        where: { id: sched.id },
        data: { lastRunAt: new Date() },
      });

      processed.push({ projectId: sched.projectId, status: "generated" });
    } catch (err) {
      processed.push({
        projectId: sched.projectId,
        status: err instanceof Error ? err.message : "error",
      });
    }
  }

  return NextResponse.json({ processed });
}
