/**
 * Client-side Stripe initialization.
 * Loads Stripe.js lazily and caches the instance.
 */

import { loadStripe } from "@stripe/stripe-js";

let stripePromise = null;

export function getStripeClient() {
  if (!stripePromise) {
    const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    if (!key) {
      console.error("NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is not set");
      return null;
    }
    stripePromise = loadStripe(key);
  }
  return stripePromise;
}
