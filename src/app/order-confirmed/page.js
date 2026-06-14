"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function OrderConfirmedContent() {
  const searchParams = useSearchParams();
  const paymentIntent = searchParams.get("payment_intent");
  const status = searchParams.get("redirect_status");

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0a0a",
      color: "#f5f5f5",
      fontFamily: "'Space Grotesk', system-ui, sans-serif",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}>
      <div style={{ textAlign: "center", maxWidth: 520, padding: 24 }}>
        {status === "succeeded" ? (
          <>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: 24 }}>
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <h1 style={{ fontSize: 32, fontWeight: 800, margin: "0 0 12px" }}>Payment Successful</h1>
            <p style={{ color: "#9ca3af", fontSize: 16, margin: "0 0 32px" }}>
              Your order has been confirmed and is being processed.
            </p>
            {paymentIntent && (
              <p style={{ color: "#6b7280", fontSize: 13, margin: "0 0 32px" }}>
                Reference: {paymentIntent.slice(-8).toUpperCase()}
              </p>
            )}
          </>
        ) : (
          <>
            <h1 style={{ fontSize: 32, fontWeight: 800, margin: "0 0 12px" }}>Payment Status</h1>
            <p style={{ color: "#9ca3af", fontSize: 16, margin: "0 0 32px" }}>
              Status: {status || "unknown"}
            </p>
          </>
        )}
        <a
          href="/"
          style={{
            display: "inline-block",
            padding: "14px 28px",
            background: "linear-gradient(135deg, #7c3aed, #6d28d9)",
            color: "#fff",
            border: "none",
            borderRadius: 12,
            fontSize: 15,
            fontWeight: 700,
            textDecoration: "none",
          }}
        >
          Continue Shopping
        </a>
      </div>
    </div>
  );
}

export default function OrderConfirmedPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: "100vh", background: "#0a0a0a", display: "flex", alignItems: "center", justifyContent: "center", color: "#6b7280" }}>
        Loading...
      </div>
    }>
      <OrderConfirmedContent />
    </Suspense>
  );
}
