/**
 * Printful API client for Vision Lynk
 *
 * Docs: https://developers.printful.com/docs
 *
 * This module handles:
 *   - Fetching store products + variants
 *   - Calculating shipping rates
 *   - Creating orders (after Stripe payment confirmed)
 *   - Estimating fulfillment costs for margin calculations
 */

const PRINTFUL_BASE = "https://api.printful.com";

class PrintfulClient {
  constructor(token) {
    this.token = token;
  }

  async request(path, options = {}) {
    const url = `${PRINTFUL_BASE}${path}`;
    const res = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${this.token}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(
        `Printful API ${res.status}: ${body.slice(0, 300)}`
      );
    }

    const data = await res.json();
    return data.result;
  }

  // ─── Products ───

  /** List all synced products in the store */
  async getProducts() {
    return this.request("/store/products");
  }

  /** Get a single product with all variants and files */
  async getProduct(id) {
    return this.request(`/store/products/${id}`);
  }

  /**
   * Get catalog product info (base prices, available sizes, etc.)
   * Use this to calculate retail prices from Printful's base cost.
   */
  async getCatalogProduct(productId) {
    return this.request(`/products/${productId}`);
  }

  /** Get variant info including pricing */
  async getCatalogVariant(variantId) {
    return this.request(`/products/variant/${variantId}`);
  }

  // ─── Shipping ───

  /**
   * Calculate shipping rates for an order.
   * @param {Object} recipient - { address1, city, state_code, country_code, zip }
   * @param {Array}  items     - [{ variant_id, quantity }]
   */
  async getShippingRates(recipient, items) {
    return this.request("/shipping/rates", {
      method: "POST",
      body: JSON.stringify({ recipient, items }),
    });
  }

  // ─── Orders ───

  /**
   * Create a new order in Printful.
   * Called AFTER Stripe payment is confirmed via webhook.
   *
   * @param {Object} params
   * @param {Object} params.recipient - shipping address
   * @param {Array}  params.items     - line items with variant_id, quantity, files[]
   * @param {Object} params.retail_costs - optional retail pricing to attach
   * @param {string} params.external_id  - Stripe payment intent ID (for reconciliation)
   */
  async createOrder({
    recipient,
    items,
    retail_costs = {},
    external_id = "",
    confirm = false,
  }) {
    return this.request("/orders", {
      method: "POST",
      body: JSON.stringify({
        recipient,
        items,
        retail_costs,
        external_id,
        confirm, // false = draft, true = auto-submit to production
      }),
    });
  }

  /** Get order status */
  async getOrder(orderId) {
    return this.request(`/orders/${orderId}`);
  }

  /** Confirm a draft order (sends to production) */
  async confirmOrder(orderId) {
    return this.request(`/orders/${orderId}/confirm`, {
      method: "POST",
    });
  }

  /** Cancel an order (only if not yet in production) */
  async cancelOrder(orderId) {
    return this.request(`/orders/${orderId}`, {
      method: "DELETE",
    });
  }

  // ─── Tax ───

  /** Calculate tax for an order */
  async getTaxRate(recipient) {
    return this.request("/tax/rates", {
      method: "POST",
      body: JSON.stringify({ recipient }),
    });
  }

  // ─── Custom Design (for Design Your Own feature) ───

  /**
   * For custom designs, you create a print file from user input.
   * This takes the design data and maps it to Printful's file format.
   *
   * In production, you'd:
   *   1. Render the user's design server-side (e.g. SVG → PNG via Sharp/Canvas)
   *   2. Upload to Printful's file library
   *   3. Attach the file URL to the order item
   *
   * @param {Object} design - { text, textColor, fontStyle, shirtColor }
   * @returns {string} URL of the uploaded print file
   */
  async uploadDesignFile(imageBuffer, filename = "custom-design.png") {
    // Printful accepts print files as URLs.
    // For custom designs, upload to your own storage (S3/Supabase Storage)
    // and pass the public URL when creating the order.
    //
    // The order item format for custom files:
    // {
    //   variant_id: 1234,
    //   quantity: 1,
    //   files: [
    //     {
    //       type: "default",   // front print
    //       url: "https://your-bucket.s3.amazonaws.com/custom-design.png"
    //     }
    //   ]
    // }
    //
    // This is a placeholder — wire up your actual storage here.
    throw new Error("Implement uploadDesignFile with your storage provider (Supabase Storage, S3, etc.)");
  }
}

// ─── Singleton ───

let client = null;

export function getPrintful() {
  if (!client) {
    const token = process.env.PRINTFUL_API_TOKEN;
    if (!token) throw new Error("PRINTFUL_API_TOKEN is not set");
    client = new PrintfulClient(token);
  }
  return client;
}

// ─── Helpers ───

/**
 * Transform Printful's product/variant data into the shape the frontend expects.
 */
export function normalizeProduct(syncProduct, syncVariants) {
  const margin = parseFloat(process.env.PROFIT_MARGIN || "0.40");

  return {
    id: syncProduct.id.toString(),
    name: syncProduct.name,
    thumbnail: syncProduct.thumbnail_url,
    variants: syncVariants.map((v) => {
      const cost = parseFloat(v.retail_price || v.price || "0");
      const retailPrice = Math.ceil(cost * (1 + margin) * 100) / 100;

      return {
        id: v.id.toString(),
        variantId: v.variant_id,
        name: v.name,
        size: v.size,
        color: v.color,
        colorCode: v.color_code || null,
        price: retailPrice,
        cost,
        sku: v.sku,
        thumbnail: v.files?.find((f) => f.type === "preview")?.preview_url || null,
        inStock: v.availability_status !== "discontinued",
      };
    }),
  };
}

/**
 * Build a Printful order recipient from checkout form data.
 */
export function buildRecipient(form) {
  return {
    name: `${form.firstName} ${form.lastName}`,
    address1: form.address,
    city: form.city,
    state_code: form.state,
    country_code: "US",
    zip: form.zip,
    email: form.email,
  };
}
