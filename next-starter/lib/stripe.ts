import "server-only";
import Stripe from "stripe";

/** Returns null when no key is configured, so pages can say so plainly. */
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  return key ? new Stripe(key) : null;
}
