/**
 * Vision Lynk shared constants
 * Used by both client and server code.
 */

// ─── Printful Product IDs ───
// Map your Printful sync product variant IDs to your storefront.
// These are the Printful catalog IDs for the base products.
// Update these after syncing your first products.
export const PRINTFUL_PRODUCTS = {
  // Bella + Canvas 3001 (Unisex Jersey Short Sleeve Tee)
  UNISEX_TEE: 71,
  // Bella + Canvas 3001CVC (Heather)
  HEATHER_TEE: 438,
  // Comfort Colors 1717 (Heavyweight)
  HEAVYWEIGHT_TEE: 380,
};

// ─── T-Shirt Color Map ───
// Maps our frontend color names to Printful variant color names
export const COLOR_MAP = {
  "#1a1a1a": "Black",
  "#f5f5f5": "White",
  "#1e2a4a": "Navy",
  "#3a3a3a": "Dark Heather",
  "#1a3a2a": "Forest",
  "#5a1a2a": "Maroon",
  "#c4b59a": "Sand Dune",
  "#2a3a8a": "True Royal",
};

// ─── Sizes ───
export const SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL"];

// ─── Pricing ───
export const CUSTOM_TEE_PRICE = 35;
export const FLAT_SHIPPING_RATE = 5.99;
export const TAX_RATE = 0.08;

// ─── Shirt Colors for Designer ───
export const SHIRT_COLORS = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f5f5f5" },
  { name: "Navy", hex: "#1e2a4a" },
  { name: "Charcoal", hex: "#3a3a3a" },
  { name: "Forest", hex: "#1a3a2a" },
  { name: "Burgundy", hex: "#5a1a2a" },
  { name: "Sand", hex: "#c4b59a" },
  { name: "Royal", hex: "#2a3a8a" },
];

export const TEXT_COLORS = [
  { name: "White", hex: "#ffffff" },
  { name: "Black", hex: "#111111" },
  { name: "Gold", hex: "#d4a017" },
  { name: "Red", hex: "#dc2626" },
  { name: "Violet", hex: "#7c3aed" },
  { name: "Cyan", hex: "#06b6d4" },
  { name: "Pink", hex: "#ec4899" },
  { name: "Lime", hex: "#84cc16" },
];

export const FONT_STYLES = [
  { name: "Bold", value: "800 normal" },
  { name: "Light", value: "300 normal" },
  { name: "Italic", value: "600 italic" },
  { name: "Heavy", value: "900 normal" },
  { name: "Thin", value: "100 normal" },
];
