import { prisma } from "./prisma";
import { sendNotificationOnce } from "./email";

export async function getCreditBalance(userId: string): Promise<number> {
  const latest = await prisma.creditLedger.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
  return latest?.balanceAfter ?? 0;
}

export async function reserveCredit(userId: string, referenceId: string, reason = "Article generation"): Promise<{ ok: boolean; balance: number }> {
  return prisma.$transaction(async (tx) => {
    const latest = await tx.creditLedger.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
    const current = latest?.balanceAfter ?? 0;
    if (current < 1) {
      return { ok: false, balance: current };
    }
    const nextBalance = current - 1;
    await tx.creditLedger.create({
      data: {
        userId,
        delta: -1,
        balanceAfter: nextBalance,
        reason,
        referenceId,
      },
    });

    if (nextBalance <= 1) {
      const user = await tx.user.findUnique({ where: { id: userId } });
      if (user) {
        sendNotificationOnce({
          userId,
          email: user.email,
          eventType: "low_credits",
          referenceId: `low_${new Date().toISOString().slice(0, 10)}`,
          subject: "YatraSEO: You are running low on article credits",
          html: `<p>Hi ${user.name || "there"},</p><p>You have <strong>${nextBalance}</strong> article credit remaining. Upgrade or top up in Billing to keep your schedule running.</p>`,
        }).catch(() => {});
      }
    }

    return { ok: true, balance: nextBalance };
  });
}

export async function releaseCredit(userId: string, referenceId: string, reason = "Refund for failed generation"): Promise<number> {
  return prisma.$transaction(async (tx) => {
    const latest = await tx.creditLedger.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
    const current = latest?.balanceAfter ?? 0;
    const nextBalance = current + 1;
    await tx.creditLedger.create({
      data: {
        userId,
        delta: 1,
        balanceAfter: nextBalance,
        reason,
        referenceId,
      },
    });
    return nextBalance;
  });
}

export async function grantCredits(userId: string, amount: number, reason: string, referenceId: string): Promise<number> {
  return prisma.$transaction(async (tx) => {
    const latest = await tx.creditLedger.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
    const current = latest?.balanceAfter ?? 0;
    const nextBalance = Math.max(0, current + amount);
    await tx.creditLedger.create({
      data: {
        userId,
        delta: nextBalance - current,
        balanceAfter: nextBalance,
        reason,
        referenceId,
      },
    });
    return nextBalance;
  });
}
