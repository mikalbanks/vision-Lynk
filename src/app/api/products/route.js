/**
 * GET /api/products
 *
 * Fetches all synced products from Printful, normalizes them
 * with retail pricing (base cost + margin), and returns them
 * to the frontend.
 *
 * Cache: revalidates every 5 minutes in production.
 */

import { NextResponse } from "next/server";
import { getPrintful, normalizeProduct } from "@/lib/printful";

export const revalidate = 300; // ISR: refresh every 5 min

export async function GET() {
  try {
    const printful = getPrintful();

    // 1. Get all synced products (paginated — Printful returns up to 100)
    const products = await printful.getProducts();

    // 2. Fetch full details (variants, files) for each product
    const detailed = await Promise.all(
      products.map(async (p) => {
        try {
          const full = await printful.getProduct(p.id);
          return normalizeProduct(full.sync_product, full.sync_variants);
        } catch (err) {
          console.error(`Failed to fetch product ${p.id}:`, err.message);
          return null;
        }
      })
    );

    const result = detailed.filter(Boolean);

    return NextResponse.json({
      products: result,
      count: result.length,
    });
  } catch (err) {
    console.error("Products API error:", err);
    return NextResponse.json(
      { error: "Failed to load products" },
      { status: 500 }
    );
  }
}
