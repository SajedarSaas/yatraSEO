import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { grantCredits, getCreditBalance } from "@/lib/credits";

export async function GET() {
  try {
    await requireAdmin();
    const [users, jobs, articles] = await Promise.all([
      prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        include: { subscription: true, project: true },
        take: 100,
      }),
      prisma.job.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
        include: { project: { select: { domain: true } } },
      }),
      prisma.article.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
        select: { id: true, title: true, status: true, tokenCostUsd: true, wordCount: true, createdAt: true },
      }),
    ]);

    const usersWithCredits = await Promise.all(
      users.map(async (u) => ({
        ...u,
        credits: await getCreditBalance(u.id),
      }))
    );

    return NextResponse.json({ users: usersWithCredits, jobs, articles });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    return NextResponse.json(
      { error: msg },
      { status: msg === "UNAUTHORIZED" ? 401 : msg === "FORBIDDEN" ? 403 : 500 }
    );
  }
}

const adminActionSchema = z.object({
  userId: z.string(),
  action: z.enum(["adjust_credits", "toggle_suspend"]),
  delta: z.number().int().optional(),
  reason: z.string().optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const body = adminActionSchema.parse(await req.json());

    if (body.action === "adjust_credits" && typeof body.delta === "number") {
      const balance = await grantCredits(
        body.userId,
        body.delta,
        body.reason || "Admin credit adjustment",
        `admin_${Date.now()}`
      );
      return NextResponse.json({ ok: true, balance });
    }

    if (body.action === "toggle_suspend") {
      const target = await prisma.user.findUnique({ where: { id: body.userId } });
      if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });
      const updated = await prisma.user.update({
        where: { id: body.userId },
        data: { suspended: !target.suspended },
      });
      return NextResponse.json({ ok: true, suspended: updated.suspended });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    return NextResponse.json(
      { error: msg },
      { status: msg === "UNAUTHORIZED" ? 401 : msg === "FORBIDDEN" ? 403 : 400 }
    );
  }
}
