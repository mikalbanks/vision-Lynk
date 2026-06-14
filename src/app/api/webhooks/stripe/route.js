/**
 * POST /api/webhooks/stripe
 *
 * Handles Stripe webhook events. The critical event is
 * payment_intent.succeeded — when this fires, we know
 * the money is captured and we can safely create the
 * Printful order.
 *
 * This is more reliable than the client-side flow because
 * it handles edge cases (user closes browser, network drop, etc.)
 *
 * Setup:
 *   1. In Stripe Dashboard → Webhooks → Add endpoint
 *   2. URL: https://yourdomain.com/api/webhooks/stripe
 *   3. Listen for: payment_intent.succeeded, payment_intent.payment_failed
 *   4. Copy the signing secret → STRIPE_WEBHOOK_SECRET in .env
 *
 *   Dev: Run `npm run stripe:listen` to forward events locally.
 */

import { NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/stripe";
import { getPrintful, buildRecipient } from "@/lib/printful";

// Next.js App Router: disable body parsing so we get the raw body
export const runtime = "nodejs";

export async function POST(request) {
  let event;

  try {
    // ─── Verify webhook signature ───
    const rawBody = await request.text();
    const signature = request.headers.get("stripe-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "Missing signature" },
        { status: 400 }
      );
    }

    event = verifyWebhookSignature(rawBody, signature);
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message);
    return NextResponse.json(
      { error: "Invalid signature" },
      { status: 400 }
    );
  }

  // ─── Handle events ───
  switch (event.type) {
    case "payment_intent.succeeded": {
      const paymentIntent = event.data.object;
      console.log(
        `✅ Payment succeeded: ${paymentIntent.id}`,
        `Amount: $${(paymentIntent.amount / 100).toFixed(2)}`
      );

      // The order creation can also be triggered here as a fallback
      // if the client-side /api/orders call didn't go through.
      //
      // To do this, store the cart items in the PaymentIntent metadata
      // during checkout, then reconstruct the order here.
      //
      // For now, the primary order creation happens client-side
      // via /api/orders after payment confirmation. This webhook
      // serves as a safety net.

      try {
        // Check if order was already created (idempotency)
        // You'd check your database here:
        //   const existing = await db.orders.findByPaymentIntent(paymentIntent.id);
        //   if (existing) break;

        // If order wasn't created client-side, create it here
        // using metadata stored during checkout:
        const metadata = paymentIntent.metadata;
        if (metadata.store === "vision-lynk") {
          console.log(
            `Order items: ${metadata.itemSummary || "see payment intent"}`
          );

          // TODO: If you store full cart data in metadata or a DB,
          // reconstruct and submit the Printful order here.
          // This is your safety net for dropped client connections.
        }
      } catch (err) {
        console.error(
          "CRITICAL: Webhook order creation failed for",
          paymentIntent.id,
          err
        );
        // Alert your team — payment was taken but order not created
        // In production: send to Slack/Discord/email alerting
      }

      break;
    }

    case "payment_intent.payment_failed": {
      const paymentIntent = event.data.object;
      console.error(
        `❌ Payment failed: ${paymentIntent.id}`,
        `Reason: ${paymentIntent.last_payment_error?.message || "unknown"}`
      );
      break;
    }

    case "charge.refunded": {
      const charge = event.data.object;
      console.log(`💰 Refund processed: ${charge.id}`);
      // TODO: Cancel the Printful order if not yet in production
      // const printful = getPrintful();
      // await printful.cancelOrder(externalOrderId);
      break;
    }

    default:
      // Unhandled event type — log but don't error
      console.log(`Unhandled webhook event: ${event.type}`);
  }

  // Always return 200 to acknowledge receipt
  return NextResponse.json({ received: true });
}
