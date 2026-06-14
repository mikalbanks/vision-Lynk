/**
 * Stripe integration for Vision Lynk
 *
 * Handles:
 *   - Creating payment intents (server-side)
 *   - Verifying webhook signatures
 *   - Client-side publishable key export
 */

import Stripe from "stripe";

let stripeInstance = null;

export function getStripe() {
  if (!stripeInstance) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
    stripeInstance = new Stripe(key, { apiVersion: "2024-06-20" });
  }
  return stripeInstance;
}

/**
 * Create a Stripe PaymentIntent for the cart.
 *
 * @param {Object} params
 * @param {number} params.amount       - Total in cents (e.g., 4599 = $45.99)
 * @param {string} params.email        - Customer email for receipt
 * @param {Object} params.metadata     - Attach order details for reconciliation
 * @param {Object} params.shipping     - Shipping address for Stripe's records
 * @returns {Object} { clientSecret, paymentIntentId }
 */
export async function createPaymentIntent({
  amount,
  email,
  metadata = {},
  shipping = null,
}) {
  const stripe = getStripe();

  const params = {
    amount,
    currency: "usd",
    receipt_email: email,
    metadata: {
      store: "vision-lynk",
      ...metadata,
    },
    automatic_payment_methods: { enabled: true },
  };

  if (shipping) {
    params.shipping = {
      name: shipping.name,
      address: {
        line1: shipping.address1,
        city: shipping.city,
        state: shipping.state,
        postal_code: shipping.zip,
        country: "US",
      },
    };
  }

  const paymentIntent = await stripe.paymentIntents.create(params);

  return {
    clientSecret: paymentIntent.client_secret,
    paymentIntentId: paymentIntent.id,
  };
}

/**
 * Verify a Stripe webhook signature.
 *
 * @param {string|Buffer} rawBody   - The raw request body
 * @param {string}        signature - The Stripe-Signature header
 * @returns {Object} The verified event object
 */
export function verifyWebhookSignature(rawBody, signature) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw new Error("STRIPE_WEBHOOK_SECRET is not set");
  return stripe.webhooks.constructEvent(rawBody, signature, secret);
}

/**
 * Calculate order totals from cart items.
 *
 * @param {Array}  items    - Cart items with { price, qty }
 * @param {number} shipping - Flat shipping rate in dollars
 * @param {number} taxRate  - Tax rate as decimal (e.g., 0.08 = 8%)
 * @returns {Object} { subtotal, shipping, tax, total, totalCents }
 */
export function calculateTotals(items, shipping = 5.99, taxRate = 0.08) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = Math.round(subtotal * taxRate * 100) / 100;
  const total = Math.round((subtotal + shipping + tax) * 100) / 100;
  const totalCents = Math.round(total * 100);

  return { subtotal, shipping, tax, total, totalCents };
}
