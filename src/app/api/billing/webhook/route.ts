import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { grantCredits } from "@/lib/credits";
import { sendNotificationOnce } from "@/lib/email";

export async function POST(req: NextRequest) {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripeKey || !webhookSecret) {
    return NextResponse.json({ error: "Stripe webhook not configured" }, { status: 400 });
  }

  const stripe = new Stripe(stripeKey);
  const sig = req.headers.get("stripe-signature");
  if (!sig) return NextResponse.json({ error: "Missing signature" }, { status: 400 });

  const rawBody = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid signature" },
      { status: 400 }
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = session.metadata?.userId;
    const plan = session.metadata?.plan === "growth" ? "growth" : "starter";
    const monthlyCredits = plan === "growth" ? 25 : 8;

    if (userId) {
      await prisma.subscription.upsert({
        where: { userId },
        update: {
          stripeCustomerId: String(session.customer || ""),
          stripeSubscriptionId: String(session.subscription || ""),
          plan,
          status: "active",
          monthlyCredits,
        },
        create: {
          userId,
          stripeCustomerId: String(session.customer || ""),
          stripeSubscriptionId: String(session.subscription || ""),
          plan,
          status: "active",
          monthlyCredits,
        },
      });
      await grantCredits(userId, monthlyCredits, `${plan} plan activated`, session.id);
    }
  }

  if (event.type === "invoice.payment_failed") {
    const invoice = event.data.object as Stripe.Invoice;
    const customerId = String(invoice.customer || "");
    const sub = await prisma.subscription.findFirst({
      where: { stripeCustomerId: customerId },
      include: { user: true },
    });
    if (sub) {
      await prisma.subscription.update({
        where: { id: sub.id },
        data: { status: "past_due" },
      });
      await sendNotificationOnce({
        userId: sub.userId,
        email: sub.user.email,
        eventType: "payment_failed",
        referenceId: invoice.id,
        subject: "YatraSEO: Payment failed",
        html: `<p>Your subscription payment failed. Please update your payment method in Billing to avoid service interruption.</p>`,
      }).catch(() => {});
    }
  }

  if (event.type === "customer.subscription.deleted") {
    const subscription = event.data.object as Stripe.Subscription;
    await prisma.subscription.updateMany({
      where: { stripeSubscriptionId: subscription.id },
      data: { plan: "free", status: "canceled", monthlyCredits: 0 },
    });
  }

  return NextResponse.json({ received: true });
}
