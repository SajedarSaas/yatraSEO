import { NextResponse } from "next/server";
import Stripe from "stripe";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    const user = await requireUser();
    const sub = await prisma.subscription.findUnique({ where: { userId: user.id } });
    if (!sub) return NextResponse.json({ error: "No subscription" }, { status: 404 });

    if (sub.stripeSubscriptionId && process.env.STRIPE_SECRET_KEY) {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      await stripe.subscriptions.cancel(sub.stripeSubscriptionId);
    }

    const updated = await prisma.subscription.update({
      where: { id: sub.id },
      data: {
        plan: "free",
        status: "canceled",
        monthlyCredits: 0,
      },
    });

    return NextResponse.json({ subscription: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Cancel failed";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 400 });
  }
}
