import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { z } from "zod";
import { requireUser } from "@/lib/auth";

const schema = z.object({
  plan: z.enum(["starter", "growth"]),
});

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const { plan } = schema.parse(await req.json());

    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey) {
      return NextResponse.json(
        { error: "Stripe is not configured. Set STRIPE_SECRET_KEY, STRIPE_PRICE_STARTER, and STRIPE_PRICE_GROWTH in .env." },
        { status: 400 }
      );
    }

    const priceId =
      plan === "starter" ? process.env.STRIPE_PRICE_STARTER : process.env.STRIPE_PRICE_GROWTH;
    if (!priceId) {
      return NextResponse.json(
        { error: `Missing STRIPE_PRICE_${plan.toUpperCase()} in .env` },
        { status: 400 }
      );
    }

    const stripe = new Stripe(stripeKey);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer_email: user.email,
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${appUrl}/billing?success=1`,
      cancel_url: `${appUrl}/billing?canceled=1`,
      metadata: {
        userId: user.id,
        plan,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Checkout failed";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 400 });
  }
}
