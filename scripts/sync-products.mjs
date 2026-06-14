#!/usr/bin/env node

/**
 * Product sync utility
 *
 * Run: npm run printful:sync
 *
 * Verifies your Printful API connection and lists all
 * synced products with their variants and pricing.
 * Useful for debugging and initial setup.
 */

import "dotenv/config";

const PRINTFUL_BASE = "https://api.printful.com";
const TOKEN = process.env.PRINTFUL_API_TOKEN;
const MARGIN = parseFloat(process.env.PROFIT_MARGIN || "0.40");

if (!TOKEN) {
  console.error("❌ PRINTFUL_API_TOKEN not set in .env.local");
  process.exit(1);
}

async function request(path) {
  const res = await fetch(`${PRINTFUL_BASE}${path}`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Printful ${res.status}: ${text.slice(0, 200)}`);
  }
  const data = await res.json();
  return data.result;
}

async function main() {
  console.log("\n🔗 Vision Lynk — Printful Product Sync\n");

  // 1. Verify connection
  try {
    const store = await request("/stores");
    console.log(`✅ Connected to store: ${store[0]?.name || "Unknown"}`);
    console.log(`   Store ID: ${store[0]?.id}\n`);
  } catch (err) {
    console.error("❌ Connection failed:", err.message);
    process.exit(1);
  }

  // 2. List products
  const products = await request("/store/products");
  console.log(`📦 Found ${products.length} synced product(s):\n`);

  for (const p of products) {
    const full = await request(`/store/products/${p.id}`);
    const { sync_product, sync_variants } = full;

    console.log(`  ${sync_product.name}`);
    console.log(`  ID: ${sync_product.id} | Variants: ${sync_variants.length}`);

    for (const v of sync_variants) {
      const cost = parseFloat(v.retail_price || v.price || "0");
      const retail = Math.ceil(cost * (1 + MARGIN) * 100) / 100;
      console.log(
        `    → ${v.name} | Size: ${v.size} | Color: ${v.color} | ` +
        `Cost: $${cost.toFixed(2)} → Retail: $${retail.toFixed(2)} (${(MARGIN * 100).toFixed(0)}% margin)`
      );
    }
    console.log();
  }

  if (products.length === 0) {
    console.log("  No products synced yet.");
    console.log("  → Go to printful.com/dashboard and add products to your store.");
    console.log("  → Then run this script again.\n");
  }

  console.log("✅ Sync complete.\n");
}

main().catch((err) => {
  console.error("Script error:", err);
  process.exit(1);
});
