"use client";

/**
 * StripeCheckoutForm
 *
 * Wraps Stripe Elements for PCI-compliant card collection.
 * The card number, expiry, and CVC are handled by Stripe's
 * iframe — your server never touches raw card data.
 *
 * Flow:
 *   1. User fills shipping form + Stripe card element
 *   2. On submit → POST /api/checkout with cart + shipping
 *   3. Backend creates PaymentIntent, returns clientSecret
 *   4. Frontend calls stripe.confirmPayment(clientSecret)
 *   5. On success → POST /api/orders to create Printful order
 *   6. Show confirmation
 */

import { useState } from "react";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { getStripeClient } from "@/lib/stripe-client";

// ─── Inner form (must be inside <Elements>) ───

function CheckoutFormInner({ cart, shipping, totals, onSuccess, onBack }) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setProcessing(true);
    setError(null);

    try {
      // Confirm the payment with Stripe
      const { error: stripeError, paymentIntent } =
        await stripe.confirmPayment({
          elements,
          confirmParams: {
            return_url: `${window.location.origin}/order-confirmed`,
            receipt_email: shipping.email,
          },
          redirect: "if_required",
        });

      if (stripeError) {
        setError(stripeError.message);
        setProcessing(false);
        return;
      }

      if (paymentIntent?.status === "succeeded") {
        // Payment confirmed — create the Printful order
        const orderRes = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            paymentIntentId: paymentIntent.id,
            items: cart,
            shipping,
          }),
        });

        const orderData = await orderRes.json();

        if (!orderRes.ok) {
          // Payment succeeded but order creation failed.
          // The webhook will retry, but alert the user.
          console.error("Order creation failed:", orderData);
          onSuccess({
            paymentIntentId: paymentIntent.id,
            warning:
              "Payment confirmed but we had trouble submitting your order. Our team has been notified and will process it shortly.",
          });
          return;
        }

        onSuccess({
          paymentIntentId: paymentIntent.id,
          orderId: orderData.orderId,
        });
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
      console.error("Payment error:", err);
    }

    setProcessing(false);
  };

  return (
    <div>
      <div className="mb-6">
        <PaymentElement
          options={{
            layout: "tabs",
            style: {
              base: {
                fontSize: "16px",
                color: "#f5f5f5",
                "::placeholder": { color: "#6b7280" },
              },
            },
          }}
        />
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={!stripe || processing}
        className="w-full py-4 rounded-xl text-white font-bold text-base transition-all"
        style={{
          background: processing
            ? "#4b5563"
            : "linear-gradient(135deg, #7c3aed, #6d28d9)",
          opacity: processing ? 0.7 : 1,
          cursor: processing ? "wait" : "pointer",
          border: "none",
        }}
      >
        {processing
          ? "Processing..."
          : `Pay $${totals.total.toFixed(2)}`}
      </button>

      <p className="text-center text-xs mt-3" style={{ color: "#4b5563" }}>
        Secured by Stripe · Your card info never touches our servers
      </p>
    </div>
  );
}

// ─── Wrapper that initializes Stripe Elements ───

export default function StripeCheckoutForm({
  clientSecret,
  cart,
  shipping,
  totals,
  onSuccess,
  onBack,
}) {
  const stripePromise = getStripeClient();

  if (!clientSecret || !stripePromise) {
    return (
      <div className="text-center py-12" style={{ color: "#6b7280" }}>
        Loading payment form...
      </div>
    );
  }

  return (
    <Elements
      stripe={stripePromise}
      options={{
        clientSecret,
        appearance: {
          theme: "night",
          variables: {
            colorPrimary: "#7c3aed",
            colorBackground: "#1a1a1e",
            colorText: "#f5f5f5",
            colorDanger: "#ef4444",
            fontFamily: "Space Grotesk, system-ui, sans-serif",
            borderRadius: "10px",
          },
        },
      }}
    >
      <CheckoutFormInner
        cart={cart}
        shipping={shipping}
        totals={totals}
        onSuccess={onSuccess}
        onBack={onBack}
      />
    </Elements>
  );
}
