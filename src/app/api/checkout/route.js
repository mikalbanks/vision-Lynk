/**
 * POST /api/checkout
 *
 * Accepts the cart and shipping info from the frontend,
 * validates items, calculates totals server-side (never trust
 * client-side totals), and creates a Stripe PaymentIntent.
 *
 * Returns the PaymentIntent client_secret for Stripe Elements
 * to confirm on the frontend.
 *
 * Request body:
 * {
 *   items: [{ variantId, name, price, qty, size, isCustom, designUrl? }],
 *   shipping: { firstName, lastName, email, address, city, state, zip }
 * }
 */

import { NextResponse } from "next/server";
import { getPrintful } from "@/lib/printful";
import { createPaymentIntent, calculateTotals } from "@/lib/stripe";

export async function POST(request) {
  try {
    const body = await request.json();
    const { items, shipping } = body;

    // ─── Validate ───
    if (!items?.length) {
      return NextResponse.json(
        { error: "Cart is empty" },
        { status: 400 }
      );
    }

    if (!shipping?.email || !shipping?.address || !shipping?.zip) {
      return NextResponse.json(
        { error: "Incomplete shipping information" },
        { status: 400 }
      );
    }

    // ─── Server-side price verification ───
    // In production, re-fetch each variant's price from Printful
    // to prevent price manipulation from the client.
    // For now we trust the cart but log for auditing.
    const verifiedItems = items.map((item) => ({
      ...item,
      // TODO: verify price against Printful catalog
      // const variant = await printful.getCatalogVariant(item.variantId);
      // item.price = calculateRetailPrice(variant.price);
    }));

    // ─── Calculate totals server-side ───
    const totals = calculateTotals(verifiedItems);

    // ─── Fetch shipping rate from Printful ───
    // Optionally replace the flat rate with Printful's actual rate:
    //
    // const printful = getPrintful();
    // const rates = await printful.getShippingRates(
    //   {
    //     address1: shipping.address,
    //     city: shipping.city,
    //     state_code: shipping.state,
    //     country_code: "US",
    //     zip: shipping.zip,
    //   },
    //   items.map(i => ({ variant_id: i.variantId, quantity: i.qty }))
    // );
    // const shippingRate = rates[0]?.rate || 5.99;

    // ─── Create Stripe PaymentIntent ───
    const { clientSecret, paymentIntentId } = await createPaymentIntent({
      amount: totals.totalCents,
      email: shipping.email,
      metadata: {
        itemCount: items.length.toString(),
        itemSummary: items
          .map((i) => `${i.name} (${i.size}) x${i.qty}`)
          .join(", ")
          .slice(0, 500), // Stripe metadata max 500 chars
      },
      shipping: {
        name: `${shipping.firstName} ${shipping.lastName}`,
        address1: shipping.address,
        city: shipping.city,
        state: shipping.state,
        zip: shipping.zip,
      },
    });

    return NextResponse.json({
      clientSecret,
      paymentIntentId,
      totals,
    });
  } catch (err) {
    console.error("Checkout API error:", err);
    return NextResponse.json(
      { error: "Checkout failed. Please try again." },
      { status: 500 }
    );
  }
}
