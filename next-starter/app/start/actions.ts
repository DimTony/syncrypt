"use server";

import { findPlan, isEmail } from "@/lib/site";
import { getStripe } from "@/lib/stripe";

type CheckoutResult = { url: string } | { error: string };

export async function createCheckout(input: {
  name: string;
  email: string;
  planId: string;
}): Promise<CheckoutResult> {
  // Server actions are public endpoints, so validate again here.
  const name = String(input?.name ?? "").trim().slice(0, 200);
  const email = String(input?.email ?? "").trim();
  const plan = findPlan(String(input?.planId ?? ""));
  if (!name || !isEmail(email) || !plan) {
    return { error: "Some details are missing or invalid. Go back and check them." };
  }

  const stripe = getStripe();
  if (!stripe) {
    return { error: "Payments aren't set up yet. Add STRIPE_SECRET_KEY to .env.local." };
  }

  const baseUrl = process.env.SITE_URL ?? "http://localhost:3000";
  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: plan.amount,
            product_data: { name: plan.name, description: plan.description },
          },
        },
      ],
      metadata: { name, planId: plan.id },
      success_url: `${baseUrl}/order/{CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/start`,
    });
    if (!session.url) throw new Error("Stripe returned no checkout URL");
    return { url: session.url };
  } catch (err) {
    console.error("Checkout failed", err);
    return { error: "We couldn't open checkout. You haven't been charged. Please try again." };
  }
}
