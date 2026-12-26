import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCreditBalance } from "@/lib/credits";

export async function GET() {
  try {
    const user = await requireUser();
    const [subscription, balance, ledger] = await Promise.all([
      prisma.subscription.findUnique({ where: { userId: user.id } }),
      getCreditBalance(user.id),
      prisma.creditLedger.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
    ]);

    return NextResponse.json({
      subscription,
      balance,
      ledger,
      stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 500 });
  }
}
