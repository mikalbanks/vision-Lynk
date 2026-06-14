/**
 * POST /api/orders
 *
 * Called after Stripe payment is confirmed (either from the
 * webhook or directly after client-side confirmation).
 *
 * Creates an order in Printful and returns the order details.
 *
 * Request body:
 * {
 *   paymentIntentId: "pi_...",
 *   items: [{ variantId, qty, name, size, isCustom, designUrl? }],
 *   shipping: { firstName, lastName, email, address, city, state, zip }
 * }
 */

import { NextResponse } from "next/server";
import { getPrintful, buildRecipient } from "@/lib/printful";
import { getStripe } from "@/lib/stripe";

export async function POST(request) {
  try {
    const body = await request.json();
    const { paymentIntentId, items, shipping } = body;

    // ─── Verify payment was actually successful ───
    const stripe = getStripe();
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== "succeeded") {
      return NextResponse.json(
        { error: "Payment not confirmed" },
        { status: 400 }
      );
    }

    // ─── Build Printful order ───
    const printful = getPrintful();
    const recipient = buildRecipient(shipping);

    const printfulItems = items.map((item) => {
      const orderItem = {
        variant_id: item.variantId,
        quantity: item.qty,
        name: item.name,
        retail_price: item.price?.toFixed(2),
      };

      // For custom designs, attach the print file
      if (item.isCustom && item.designUrl) {
        orderItem.files = [
          {
            type: "default", // front print
            url: item.designUrl,
          },
        ];
      }

      return orderItem;
    });

    // ─── Create order in Printful ───
    // confirm: false creates a draft order you can review
    // confirm: true sends straight to production
    const order = await printful.createOrder({
      recipient,
      items: printfulItems,
      external_id: paymentIntentId,
      confirm: false, // Set to true for auto-fulfillment
    });

    return NextResponse.json({
      success: true,
      orderId: order.id,
      status: order.status,
      estimatedDelivery: "3-5 business days",
    });
  } catch (err) {
    console.error("Order creation error:", err);

    // If Printful order fails but payment succeeded,
    // log this for manual reconciliation
    if (err.message?.includes("Printful")) {
      console.error(
        "CRITICAL: Payment succeeded but Printful order failed.",
        "PaymentIntent:", body?.paymentIntentId,
        "Manual intervention required."
      );
    }

    return NextResponse.json(
      { error: "Order creation failed. Our team has been notified." },
      { status: 500 }
    );
  }
}
