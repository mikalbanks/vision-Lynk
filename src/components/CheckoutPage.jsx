"use client";

/**
 * CheckoutPage component
 *
 * Two-phase checkout:
 *   Phase 1: Shipping form → creates PaymentIntent via /api/checkout
 *   Phase 2: Stripe Elements card form → confirms payment → creates order
 *
 * This keeps the flow fast — the PaymentIntent is only created
 * after the user has filled shipping details, so we know the
 * amount before we hit Stripe.
 */

import { useState } from "react";
import dynamic from "next/dynamic";

// Dynamic import to avoid SSR issues with Stripe Elements
const StripeCheckoutForm = dynamic(
  () => import("@/components/StripeCheckoutForm"),
  { ssr: false }
);

export default function CheckoutPage({ cart, onBack, onConfirm }) {
  const [phase, setPhase] = useState("shipping"); // shipping | payment
  const [shipping, setShipping] = useState({
    email: "",
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    state: "",
    zip: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [clientSecret, setClientSecret] = useState(null);
  const [totals, setTotals] = useState(null);

  const update = (field) => (e) =>
    setShipping((s) => ({ ...s, [field]: e.target.value }));

  // ─── Phase 1: Validate shipping + create PaymentIntent ───

  const validateShipping = () => {
    const e = {};
    if (!shipping.email.includes("@")) e.email = true;
    if (!shipping.firstName.trim()) e.firstName = true;
    if (!shipping.lastName.trim()) e.lastName = true;
    if (!shipping.address.trim()) e.address = true;
    if (!shipping.city.trim()) e.city = true;
    if (!shipping.state.trim()) e.state = true;
    if (!shipping.zip.trim()) e.zip = true;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleContinueToPayment = async () => {
    if (!validateShipping()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: cart, shipping }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setClientSecret(data.clientSecret);
      setTotals(data.totals);
      setPhase("payment");
    } catch (err) {
      console.error("Checkout error:", err);
      setErrors({ form: err.message });
    }
    setLoading(false);
  };

  // ─── Phase 2: Payment confirmed ───

  const handlePaymentSuccess = (result) => {
    onConfirm({
      ...shipping,
      ...result,
      total: totals?.total || 0,
    });
  };

  // ─── Field component ───

  const Field = ({ label, field, placeholder, type = "text", half }) => (
    <div style={{ flex: half ? "1 1 45%" : "1 1 100%", minWidth: half ? 140 : "auto" }}>
      <label
        style={{
          fontSize: 12,
          fontWeight: 600,
          color: errors[field] ? "#ef4444" : "#9ca3af",
          display: "block",
          marginBottom: 6,
        }}
      >
        {label}
      </label>
      <input
        type={type}
        value={shipping[field]}
        onChange={update(field)}
        placeholder={placeholder}
        style={{
          width: "100%",
          padding: "12px 14px",
          background: "#1a1a1e",
          border: `1px solid ${errors[field] ? "#ef4444" : "rgba(255,255,255,0.1)"}`,
          borderRadius: 10,
          color: "#f5f5f5",
          fontSize: 15,
          fontFamily: "'Space Grotesk', system-ui",
          outline: "none",
          boxSizing: "border-box",
        }}
      />
    </div>
  );

  return (
    <div style={{ animation: "fadeUp 0.4s ease-out" }}>
      <button
        onClick={phase === "payment" ? () => setPhase("shipping") : onBack}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          background: "none",
          border: "none",
          color: "#7c3aed",
          fontSize: 14,
          fontWeight: 600,
          cursor: "pointer",
          marginBottom: 32,
          fontFamily: "inherit",
        }}
      >
        ← {phase === "payment" ? "Back to shipping" : "Back to cart"}
      </button>

      <div style={{ display: "flex", gap: 48, flexWrap: "wrap" }}>
        {/* Left: Form */}
        <div style={{ flex: "1 1 380px", maxWidth: 520 }}>
          <h2
            style={{
              fontSize: 28,
              fontWeight: 800,
              letterSpacing: "-0.02em",
              margin: "0 0 8px",
              color: "#f5f5f5",
            }}
          >
            {phase === "shipping" ? "Shipping" : "Payment"}
          </h2>
          <p style={{ color: "#6b7280", fontSize: 14, marginBottom: 28 }}>
            {phase === "shipping"
              ? "Where should we send your tees?"
              : "Secure payment powered by Stripe"}
          </p>

          {phase === "shipping" ? (
            <>
              <div style={{ marginBottom: 24 }}>
                <Field label="Email" field="email" placeholder="you@email.com" type="email" />
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginBottom: 24 }}>
                <Field label="First Name" field="firstName" placeholder="First" half />
                <Field label="Last Name" field="lastName" placeholder="Last" half />
                <Field label="Address" field="address" placeholder="123 Main St" />
                <Field label="City" field="city" placeholder="City" half />
                <Field label="State" field="state" placeholder="GA" half />
                <Field label="ZIP" field="zip" placeholder="31401" half />
              </div>

              {errors.form && (
                <div
                  style={{
                    marginBottom: 16,
                    padding: 12,
                    borderRadius: 10,
                    background: "rgba(239,68,68,0.1)",
                    border: "1px solid rgba(239,68,68,0.2)",
                    color: "#ef4444",
                    fontSize: 13,
                  }}
                >
                  {errors.form}
                </div>
              )}

              <button
                onClick={handleContinueToPayment}
                disabled={loading}
                style={{
                  width: "100%",
                  padding: "14px 0",
                  background: loading ? "#4b5563" : "linear-gradient(135deg, #7c3aed, #6d28d9)",
                  color: "white",
                  border: "none",
                  borderRadius: 12,
                  fontSize: 15,
                  fontWeight: 700,
                  cursor: loading ? "wait" : "pointer",
                  fontFamily: "inherit",
                }}
              >
                {loading ? "Setting up payment..." : "Continue to Payment"}
              </button>
            </>
          ) : (
            <StripeCheckoutForm
              clientSecret={clientSecret}
              cart={cart}
              shipping={shipping}
              totals={totals}
              onSuccess={handlePaymentSuccess}
              onBack={() => setPhase("shipping")}
            />
          )}
        </div>

        {/* Right: Order Summary */}
        <div style={{ flex: "1 1 280px", maxWidth: 360 }}>
          <div
            style={{
              background: "#141416",
              borderRadius: 16,
              border: "1px solid rgba(255,255,255,0.06)",
              padding: 24,
              position: "sticky",
              top: 100,
            }}
          >
            <h3 style={{ fontSize: 16, fontWeight: 700, color: "#f5f5f5", marginBottom: 20 }}>
              Order Summary
            </h3>

            {cart.map((item, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 0",
                  borderBottom: "1px solid rgba(255,255,255,0.04)",
                }}
              >
                <div>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#f5f5f5" }}>
                    {item.name} {item.qty > 1 && `×${item.qty}`}
                  </p>
                  <p style={{ margin: "2px 0 0", fontSize: 11, color: "#6b7280" }}>
                    Size {item.size}
                  </p>
                </div>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#9ca3af" }}>
                  ${(item.price * item.qty).toFixed(2)}
                </span>
              </div>
            ))}

            {totals && (
              <div style={{ marginTop: 16, paddingTop: 12, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#9ca3af", marginBottom: 6 }}>
                  <span>Subtotal</span>
                  <span>${totals.subtotal.toFixed(2)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#9ca3af", marginBottom: 6 }}>
                  <span>Shipping</span>
                  <span>${totals.shipping.toFixed(2)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#9ca3af", marginBottom: 14 }}>
                  <span>Tax</span>
                  <span>${totals.tax.toFixed(2)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 800, color: "#f5f5f5" }}>
                  <span>Total</span>
                  <span>${totals.total.toFixed(2)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
