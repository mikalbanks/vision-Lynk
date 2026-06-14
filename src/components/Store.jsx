"use client";

import { useState, useReducer, useEffect, useCallback } from "react";
import CheckoutPage from "@/components/CheckoutPage";

const SHIRT_COLORS = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f5f5f5" },
  { name: "Navy", hex: "#1e2a4a" },
  { name: "Charcoal", hex: "#3a3a3a" },
  { name: "Forest", hex: "#1a3a2a" },
  { name: "Burgundy", hex: "#5a1a2a" },
  { name: "Sand", hex: "#c4b59a" },
  { name: "Royal", hex: "#2a3a8a" },
];

const TEXT_COLORS = [
  { name: "White", hex: "#ffffff" },
  { name: "Black", hex: "#111111" },
  { name: "Gold", hex: "#d4a017" },
  { name: "Red", hex: "#dc2626" },
  { name: "Violet", hex: "#7c3aed" },
  { name: "Cyan", hex: "#06b6d4" },
  { name: "Pink", hex: "#ec4899" },
  { name: "Lime", hex: "#84cc16" },
];

const FONTS = [
  { name: "Bold", value: "800 normal" },
  { name: "Light", value: "300 normal" },
  { name: "Italic", value: "600 italic" },
  { name: "Heavy", value: "900 normal" },
  { name: "Thin", value: "100 normal" },
];

const SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL"];

const PRODUCTS = [
  { id: "vl-001", name: "Vision Core Tee", price: 32, color: "#1a1a1a", textColor: "#7c3aed", text: "VISION\nLYNK", desc: "The signature piece. Premium heavyweight cotton, bold statement.", category: "signature" },
  { id: "vl-002", name: "Lynk Script", price: 34, color: "#f5f5f5", textColor: "#111111", text: "Lynk Up", desc: "Clean white tee with understated script. Everyday elevated.", category: "minimal" },
  { id: "vl-003", name: "Midnight Vision", price: 36, color: "#1e2a4a", textColor: "#d4a017", text: "VISION", desc: "Navy and gold. Elevated streetwear energy for the night.", category: "signature" },
  { id: "vl-004", name: "Forest Edition", price: 34, color: "#1a3a2a", textColor: "#ffffff", text: "VL", desc: "Minimal monogram on deep forest green. Subtle flex.", category: "minimal" },
  { id: "vl-005", name: "Burgundy Statement", price: 36, color: "#5a1a2a", textColor: "#c4b59a", text: "VISION\nLYNK", desc: "Rich burgundy with sand print. Premium fall vibes.", category: "signature" },
  { id: "vl-006", name: "Royal Lynk", price: 34, color: "#2a3a8a", textColor: "#ffffff", text: "LYNK", desc: "Royal blue with clean white type. Bold and simple.", category: "minimal" },
  { id: "vl-007", name: "Stealth Mode", price: 38, color: "#1a1a1a", textColor: "#3a3a3a", text: "VISION\nLYNK", desc: "Tone-on-tone black. You know, they know. IYKYK.", category: "premium" },
  { id: "vl-008", name: "Neon Drop", price: 38, color: "#1a1a1a", textColor: "#84cc16", text: "VL", desc: "Black and lime. High-vis minimalism. Limited drop.", category: "premium" },
];

const CUSTOM_PRICE = 35;

function cartReducer(state, action) {
  switch (action.type) {
    case "ADD": {
      const existing = state.find(
        (i) => i.productId === action.item.productId && i.size === action.item.size && i.text === action.item.text && i.shirtColor === action.item.shirtColor
      );
      if (existing) {
        return state.map((i) => (i === existing ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...state, { ...action.item, cartId: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), qty: 1 }];
    }
    case "REMOVE":
      return state.filter((i) => i.cartId !== action.cartId);
    case "QTY":
      return state.map((i) => (i.cartId === action.cartId ? { ...i, qty: Math.max(1, action.qty) } : i));
    case "CLEAR":
      return [];
    default:
      return state;
  }
}

function TShirtSVG({ shirtColor, text, textColor, fontStyle, size = 280 }) {
  const [weight, style] = (fontStyle || "800 normal").split(" ");
  const lines = (text || "").split("\n").filter(Boolean);
  const lh = lines.length > 2 ? 26 : 34;
  const fs = lines.length > 2 ? 20 : lines.some((l) => l.length > 10) ? 18 : 26;
  const startY = 195 - (lines.length * lh) / 2;

  return (
    <svg viewBox="0 0 320 380" width={size} height={size * 1.1875} style={{ display: "block" }}>
      <path
        d="M60,90 L40,100 L10,145 L45,165 L65,130 L65,340 L255,340 L255,130 L275,165 L310,145 L280,100 L260,90 L220,70 Q190,50 160,50 Q130,50 100,70 Z"
        fill={shirtColor}
        stroke="rgba(255,255,255,0.08)"
        strokeWidth="1.5"
      />
      <ellipse cx="160" cy="68" rx="38" ry="18" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1.5" />
      <line x1="65" y1="90" x2="65" y2="130" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
      <line x1="255" y1="90" x2="255" y2="130" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
      {lines.map((line, i) => (
        <text key={i} x="160" y={startY + i * lh} textAnchor="middle" dominantBaseline="middle" fill={textColor} fontSize={fs} fontWeight={weight} fontStyle={style} fontFamily="'Space Grotesk',system-ui" letterSpacing="2">
          {line}
        </text>
      ))}
    </svg>
  );
}

const Badge = ({ count }) =>
  count > 0 ? (
    <span style={{ position: "absolute", top: -6, right: -8, background: "#ec4899", color: "#fff", fontSize: 10, fontWeight: 800, width: 18, height: 18, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center" }}>
      {count}
    </span>
  ) : null;

const CartIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <path d="M16 10a4 4 0 01-8 0" />
  </svg>
);

const XIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const BackArrow = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

const CheckIconSVG = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const MinusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="5" y1="12" x2="19" y2="12" /></svg>
);
const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
);

function ColorDot({ hex, selected, onClick, size = 36 }) {
  return (
    <button
      onClick={onClick}
      title={hex}
      style={{
        width: size, height: size, borderRadius: size / 3,
        background: hex,
        border: selected ? "3px solid #7c3aed" : "2px solid rgba(255,255,255,0.12)",
        cursor: "pointer",
        boxShadow: selected ? "0 0 12px rgba(124,58,237,0.4)" : "none",
        transition: "all 0.2s", flexShrink: 0,
      }}
    />
  );
}

function SizeButton({ label, selected, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "9px 15px", borderRadius: 9,
        border: selected ? "2px solid #7c3aed" : "1px solid rgba(255,255,255,0.1)",
        background: selected ? "rgba(124,58,237,0.14)" : "transparent",
        color: selected ? "#c4b5fd" : "#9ca3af",
        fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
      }}
    >
      {label}
    </button>
  );
}

function SectionLabel({ children }) {
  return <label style={{ color: "#f5f5f5", fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: 10 }}>{children}</label>;
}

const Btn = ({ children, primary, small, full, style: s, ...props }) => (
  <button
    {...props}
    style={{
      padding: small ? "10px 20px" : "14px 28px",
      background: primary ? "linear-gradient(135deg, #7c3aed, #6d28d9)" : "rgba(255,255,255,0.06)",
      color: primary ? "#fff" : "#c4b5fd",
      border: primary ? "none" : "1px solid rgba(124,58,237,0.3)",
      borderRadius: 12, fontSize: small ? 13 : 15, fontWeight: 700,
      cursor: "pointer", fontFamily: "inherit", width: full ? "100%" : "auto",
      textAlign: "center", transition: "all 0.2s", ...s,
    }}
  >
    {children}
  </button>
);

function Toast({ message, visible }) {
  return (
    <div
      style={{
        position: "fixed", bottom: 24, left: "50%", transform: `translateX(-50%) translateY(${visible ? "0" : "20px"})`,
        background: "#1e1e24", border: "1px solid rgba(124,58,237,0.3)", color: "#c4b5fd",
        padding: "14px 28px", borderRadius: 14, fontSize: 14, fontWeight: 600,
        opacity: visible ? 1 : 0, transition: "all 0.35s ease", zIndex: 2000,
        pointerEvents: "none", boxShadow: "0 12px 40px rgba(0,0,0,0.5)",
        fontFamily: "'Space Grotesk',system-ui",
      }}
    >
      {message}
    </div>
  );
}

function CartDrawer({ open, onClose, cart, dispatch, onCheckout }) {
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(6px)", zIndex: 900, opacity: open ? 1 : 0, pointerEvents: open ? "auto" : "none", transition: "opacity 0.3s" }} />
      <div
        style={{
          position: "fixed", top: 0, right: 0, bottom: 0, width: "min(400px, 90vw)",
          background: "#111114", borderLeft: "1px solid rgba(255,255,255,0.06)",
          zIndex: 950, transform: open ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.35s ease", display: "flex", flexDirection: "column",
          fontFamily: "'Space Grotesk',system-ui",
        }}
      >
        <div style={{ padding: "20px 24px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#f5f5f5" }}>Cart ({cart.reduce((s, i) => s + i.qty, 0)})</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#6b7280", cursor: "pointer", padding: 4 }}><XIcon /></button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px" }}>
          {cart.length === 0 && (
            <div style={{ textAlign: "center", padding: "60px 0", color: "#4b5563" }}>
              <p style={{ fontSize: 15 }}>Your cart is empty</p>
            </div>
          )}
          {cart.map((item) => (
            <div key={item.cartId} style={{ display: "flex", gap: 14, padding: "16px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
              <div style={{ width: 72, height: 85, background: `radial-gradient(circle, ${item.shirtColor}aa, #0a0a0a)`, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <TShirtSVG shirtColor={item.shirtColor} text={item.text} textColor={item.textColor} fontStyle={item.fontStyle} size={60} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                  <div>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#f5f5f5" }}>{item.name}</p>
                    <p style={{ margin: "3px 0 0", fontSize: 12, color: "#6b7280" }}>Size {item.size} {item.isCustom && "· Custom"}</p>
                  </div>
                  <button onClick={() => dispatch({ type: "REMOVE", cartId: item.cartId })} style={{ background: "none", border: "none", color: "#4b5563", cursor: "pointer", padding: 2 }}><XIcon /></button>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 0, border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, overflow: "hidden" }}>
                    <button onClick={() => dispatch({ type: "QTY", cartId: item.cartId, qty: item.qty - 1 })} style={{ background: "rgba(255,255,255,0.04)", border: "none", color: "#9ca3af", cursor: "pointer", padding: "6px 10px", display: "flex" }}><MinusIcon /></button>
                    <span style={{ padding: "4px 14px", fontSize: 13, fontWeight: 600, color: "#f5f5f5" }}>{item.qty}</span>
                    <button onClick={() => dispatch({ type: "QTY", cartId: item.cartId, qty: item.qty + 1 })} style={{ background: "rgba(255,255,255,0.04)", border: "none", color: "#9ca3af", cursor: "pointer", padding: "6px 10px", display: "flex" }}><PlusIcon /></button>
                  </div>
                  <span style={{ fontSize: 15, fontWeight: 700, color: "#7c3aed" }}>${(item.price * item.qty).toFixed(2)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {cart.length > 0 && (
          <div style={{ padding: "20px 24px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 14, color: "#9ca3af" }}>
              <span>Subtotal</span><span style={{ color: "#f5f5f5", fontWeight: 600 }}>${subtotal.toFixed(2)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16, fontSize: 12, color: "#6b7280" }}>
              <span>Shipping & tax calculated at checkout</span>
            </div>
            <Btn primary full onClick={() => { onClose(); onCheckout(); }}>Checkout · ${subtotal.toFixed(2)}</Btn>
          </div>
        )}
      </div>
    </>
  );
}

function ProductDetail({ product, onBack, onAdd }) {
  const [size, setSize] = useState("M");
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    onAdd({
      productId: product.id, name: product.name, price: product.price,
      shirtColor: product.color, textColor: product.textColor, text: product.text,
      fontStyle: "800 normal", size, isCustom: false,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div style={{ animation: "fadeUp 0.4s ease-out" }}>
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 8, background: "none", border: "none", color: "#7c3aed", fontSize: 14, fontWeight: 600, cursor: "pointer", marginBottom: 32, fontFamily: "inherit" }}>
        <BackArrow /> Back to collection
      </button>
      <div style={{ display: "flex", gap: 48, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 340px", maxWidth: 460, background: `radial-gradient(circle at 50% 40%, ${product.color}88, #0a0a0a)`, borderRadius: 20, padding: "56px 32px 40px", display: "flex", justifyContent: "center", border: "1px solid rgba(255,255,255,0.06)" }}>
          <TShirtSVG shirtColor={product.color} text={product.text} textColor={product.textColor} fontStyle="800 normal" size={300} />
        </div>

        <div style={{ flex: "1 1 300px", maxWidth: 440 }}>
          <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "#7c3aed", display: "block", marginBottom: 8 }}>
            {product.category === "premium" ? "Limited Drop" : product.category === "signature" ? "Signature" : "Essential"}
          </span>
          <h1 style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.02em", margin: "0 0 8px", color: "#f5f5f5" }}>{product.name}</h1>
          <p style={{ fontSize: 28, fontWeight: 700, color: "#7c3aed", margin: "0 0 20px" }}>${product.price}</p>
          <p style={{ color: "#9ca3af", fontSize: 15, lineHeight: 1.7, margin: "0 0 32px" }}>{product.desc}</p>

          <SectionLabel>Size</SectionLabel>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 28 }}>
            {SIZES.map((s) => <SizeButton key={s} label={s} selected={size === s} onClick={() => setSize(s)} />)}
          </div>

          <SectionLabel>Details</SectionLabel>
          <div style={{ color: "#6b7280", fontSize: 13, lineHeight: 2, marginBottom: 32 }}>
            <p>100% premium combed cotton · 6.1 oz heavyweight</p>
            <p>Pre-shrunk · Side-seamed for a tailored fit</p>
            <p>DTG printed · Ships in 3-5 business days</p>
          </div>

          <Btn primary full onClick={handleAdd}>
            {added ? "Added to Cart" : "Add to Cart"}
          </Btn>
        </div>
      </div>
    </div>
  );
}

function Designer({ onAdd }) {
  const [shirtColor, setShirtColor] = useState(SHIRT_COLORS[0].hex);
  const [text, setText] = useState("YOUR\nDESIGN");
  const [textColor, setTextColor] = useState(TEXT_COLORS[0].hex);
  const [fontStyle, setFontStyle] = useState(FONTS[0].value);
  const [size, setSize] = useState("M");
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    if (!text.trim()) return;
    onAdd({
      productId: "custom-" + Date.now(),
      name: "Custom Tee",
      price: CUSTOM_PRICE,
      shirtColor, textColor, text: text.trim(), fontStyle, size, isCustom: true,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const shirtColorName = SHIRT_COLORS.find((c) => c.hex === shirtColor)?.name || "";

  return (
    <div>
      <div style={{ marginBottom: 36 }}>
        <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.02em", marginBottom: 6, color: "#f5f5f5" }}>Design Your Own</h2>
        <p style={{ color: "#6b7280", fontSize: 15 }}>Build it from scratch. ${CUSTOM_PRICE} per custom tee.</p>
      </div>

      <div style={{ display: "flex", gap: 40, flexWrap: "wrap", justifyContent: "center" }}>
        <div style={{ flex: "1 1 300px", maxWidth: 420, position: "sticky", top: 100, alignSelf: "flex-start" }}>
          <div style={{ background: `radial-gradient(circle at 50% 40%, ${shirtColor}88, #0a0a0a)`, borderRadius: 20, padding: "44px 24px 28px", display: "flex", flexDirection: "column", alignItems: "center", border: "1px solid rgba(255,255,255,0.06)" }}>
            <TShirtSVG shirtColor={shirtColor} text={text} textColor={textColor} fontStyle={fontStyle} size={280} />
            <p style={{ color: "#4b5563", fontSize: 12, marginTop: 14 }}>Live preview · {shirtColorName} tee</p>
          </div>
        </div>

        <div style={{ flex: "1 1 300px", maxWidth: 440 }}>
          <div style={{ marginBottom: 26 }}>
            <SectionLabel>Shirt Color</SectionLabel>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {SHIRT_COLORS.map((c) => <ColorDot key={c.hex} hex={c.hex} selected={shirtColor === c.hex} onClick={() => setShirtColor(c.hex)} size={38} />)}
            </div>
          </div>

          <div style={{ marginBottom: 26 }}>
            <SectionLabel>Your Text</SectionLabel>
            <textarea
              value={text} onChange={(e) => setText(e.target.value)} maxLength={50} rows={3}
              placeholder="Type your design..."
              style={{ width: "100%", padding: "14px 16px", background: "#1a1a1e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, color: "#f5f5f5", fontSize: 16, fontFamily: "'Space Grotesk',system-ui", resize: "none", outline: "none", boxSizing: "border-box" }}
            />
            <p style={{ color: "#4b5563", fontSize: 11, marginTop: 5 }}>Enter for new lines · {50 - text.length} chars left</p>
          </div>

          <div style={{ marginBottom: 26 }}>
            <SectionLabel>Text Color</SectionLabel>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {TEXT_COLORS.map((c) => <ColorDot key={c.hex} hex={c.hex} selected={textColor === c.hex} onClick={() => setTextColor(c.hex)} size={34} />)}
            </div>
          </div>

          <div style={{ marginBottom: 26 }}>
            <SectionLabel>Font Style</SectionLabel>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {FONTS.map((f) => {
                const [w, s] = f.value.split(" ");
                return (
                  <button key={f.value} onClick={() => setFontStyle(f.value)} style={{
                    padding: "10px 16px", borderRadius: 10,
                    border: fontStyle === f.value ? "2px solid #7c3aed" : "1px solid rgba(255,255,255,0.1)",
                    background: fontStyle === f.value ? "rgba(124,58,237,0.12)" : "transparent",
                    color: fontStyle === f.value ? "#c4b5fd" : "#9ca3af",
                    fontSize: 14, fontWeight: w, fontStyle: s, cursor: "pointer", fontFamily: "'Space Grotesk',system-ui",
                  }}>
                    {f.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ marginBottom: 32 }}>
            <SectionLabel>Size</SectionLabel>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {SIZES.map((s) => <SizeButton key={s} label={s} selected={size === s} onClick={() => setSize(s)} />)}
            </div>
          </div>

          <Btn primary full onClick={handleAdd}>
            {added ? "Added to Cart" : `Add Custom Tee to Cart · $${CUSTOM_PRICE}`}
          </Btn>
        </div>
      </div>
    </div>
  );
}

function Confirmation({ order, onContinue }) {
  return (
    <div style={{ animation: "fadeUp 0.5s ease-out", textAlign: "center", maxWidth: 520, margin: "40px auto" }}>
      <div style={{ marginBottom: 24 }}><CheckIconSVG /></div>
      <h2 style={{ fontSize: 32, fontWeight: 800, color: "#f5f5f5", margin: "0 0 12px" }}>Order Confirmed</h2>
      <p style={{ color: "#9ca3af", fontSize: 16, lineHeight: 1.6, margin: "0 0 8px" }}>
        Thanks, {order.firstName}! Your order is being printed.
      </p>
      <p style={{ color: "#6b7280", fontSize: 14, margin: "0 0 32px" }}>
        Confirmation sent to {order.email}
      </p>

      <div style={{ background: "#141416", borderRadius: 16, border: "1px solid rgba(255,255,255,0.06)", padding: "28px 32px", textAlign: "left", marginBottom: 32 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16, paddingBottom: 16, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div>
            <p style={{ color: "#6b7280", fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", margin: "0 0 4px" }}>Order Number</p>
            <p style={{ color: "#f5f5f5", fontSize: 16, fontWeight: 700, margin: 0 }}>VL-{order.paymentIntentId ? order.paymentIntentId.slice(-8).toUpperCase() : Date.now().toString(36).toUpperCase()}</p>
          </div>
          <div style={{ textAlign: "right" }}>
            <p style={{ color: "#6b7280", fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", margin: "0 0 4px" }}>Total</p>
            <p style={{ color: "#7c3aed", fontSize: 16, fontWeight: 700, margin: 0 }}>${order.total.toFixed(2)}</p>
          </div>
        </div>
        <div>
          <p style={{ color: "#6b7280", fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", margin: "0 0 4px" }}>Shipping To</p>
          <p style={{ color: "#f5f5f5", fontSize: 14, margin: 0, lineHeight: 1.6 }}>
            {order.firstName} {order.lastName}<br />
            {order.address}<br />
            {order.city}, {order.state} {order.zip}
          </p>
        </div>
      </div>

      {order.warning && (
        <div style={{ background: "rgba(234,179,8,0.1)", border: "1px solid rgba(234,179,8,0.2)", borderRadius: 12, padding: 16, marginBottom: 24, textAlign: "left" }}>
          <p style={{ color: "#eab308", fontSize: 13, margin: 0 }}>{order.warning}</p>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "center" }}>
        {[
          { step: "Printed", desc: "Your tee is being printed on premium cotton" },
          { step: "Quality Check", desc: "Inspected for print quality and fit" },
          { step: "Shipped", desc: "Delivered to your door in 3-5 business days" },
        ].map((item, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, width: "100%", maxWidth: 380 }}>
            <div style={{ width: 32, height: 32, borderRadius: 16, background: i === 0 ? "rgba(34,197,94,0.15)" : "rgba(255,255,255,0.04)", border: i === 0 ? "2px solid #22c55e" : "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center", color: i === 0 ? "#22c55e" : "#4b5563", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
              {i + 1}
            </div>
            <div style={{ textAlign: "left" }}>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: i === 0 ? "#22c55e" : "#9ca3af" }}>{item.step}</p>
              <p style={{ margin: 0, fontSize: 12, color: "#6b7280" }}>{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 40 }}>
        <Btn primary onClick={onContinue}>Continue Shopping</Btn>
      </div>
    </div>
  );
}

export default function VisionLynkStore() {
  const [cart, dispatch] = useReducer(cartReducer, []);
  const [view, setView] = useState("shop");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [orderData, setOrderData] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState({ msg: "", visible: false });
  const [scrolled, setScrolled] = useState(false);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  const showToast = useCallback((msg) => {
    setToast({ msg, visible: true });
    setTimeout(() => setToast((t) => ({ ...t, visible: false })), 2200);
  }, []);

  const addToCart = useCallback((item) => {
    dispatch({ type: "ADD", item });
    showToast(`Added ${item.name} to cart`);
  }, [showToast]);

  const openProduct = (p) => { setSelectedProduct(p); setView("detail"); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const navigate = (v) => { setView(v); window.scrollTo({ top: 0, behavior: "smooth" }); };

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const filtered = filter === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.category === filter);

  const navItems = [
    { id: "shop", label: "Shop" },
    { id: "design", label: "Design" },
    { id: "about", label: "About" },
  ];

  const handleCheckoutConfirm = (data) => {
    dispatch({ type: "CLEAR" });
    setOrderData(data);
    navigate("confirmed");
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", color: "#f5f5f5", fontFamily: "'Space Grotesk',system-ui,-apple-system,sans-serif" }}>
      {/* Nav */}
      <nav style={{
        position: "sticky", top: 0, zIndex: 100, padding: "14px 24px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: scrolled ? "rgba(10,10,10,0.93)" : "transparent",
        backdropFilter: scrolled ? "blur(16px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(255,255,255,0.05)" : "none",
        transition: "all 0.3s",
      }}>
        <button onClick={() => navigate("shop")} style={{ display: "flex", alignItems: "center", gap: 8, background: "none", border: "none", cursor: "pointer" }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg, #7c3aed, #ec4899)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 12, color: "white" }}>VL</div>
          <span style={{ fontWeight: 700, fontSize: 17, color: "#f5f5f5", letterSpacing: "-0.02em" }}>Vision<span style={{ color: "#7c3aed" }}>Lynk</span></span>
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          {navItems.map((n) => (
            <button key={n.id} onClick={() => navigate(n.id)} style={{
              padding: "7px 14px", borderRadius: 9, border: "none",
              background: view === n.id || (n.id === "shop" && view === "detail") ? "rgba(124,58,237,0.14)" : "transparent",
              color: view === n.id || (n.id === "shop" && view === "detail") ? "#c4b5fd" : "#6b7280",
              fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
            }}>
              {n.label}
            </button>
          ))}
          <button onClick={() => setDrawerOpen(true)} style={{ position: "relative", background: "none", border: "none", color: "#9ca3af", cursor: "pointer", padding: "6px 8px", marginLeft: 4 }}>
            <CartIcon /><Badge count={cartCount} />
          </button>
        </div>
      </nav>

      {/* Hero */}
      {view === "shop" && (
        <section style={{ padding: "64px 24px 48px", textAlign: "center", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: "-40%", left: "50%", transform: "translateX(-50%)", width: 600, height: 600, background: "radial-gradient(circle, rgba(124,58,237,0.1) 0%, transparent 70%)", animation: "glow 6s ease-in-out infinite", pointerEvents: "none" }} />
          <div style={{ position: "relative", animation: "fadeUp 0.7s ease-out" }}>
            <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.2em", textTransform: "uppercase", color: "#7c3aed", marginBottom: 14 }}>Custom Streetwear · Print on Demand</p>
            <h1 style={{ fontSize: "clamp(38px, 7vw, 72px)", fontWeight: 900, lineHeight: 0.95, letterSpacing: "-0.04em", margin: "0 0 16px" }}>
              Vision<span style={{ display: "block", background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 40%, #ec4899 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>Lynk</span>
            </h1>
            <p style={{ color: "#6b7280", fontSize: 16, maxWidth: 440, margin: "0 auto 28px", lineHeight: 1.6 }}>
              Premium custom tees — shop the collection or design your own from scratch.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <Btn primary onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })}>Shop Collection</Btn>
              <Btn onClick={() => navigate("design")}>Design Your Own</Btn>
            </div>
          </div>
        </section>
      )}

      {/* Main Content */}
      <main style={{ maxWidth: 1080, margin: "0 auto", padding: "0 24px 80px" }}>
        {view === "shop" && (
          <section id="products" style={{ animation: "fadeUp 0.4s ease-out" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28, flexWrap: "wrap", gap: 12 }}>
              <h2 style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.02em" }}>The Collection</h2>
              <div style={{ display: "flex", gap: 6 }}>
                {[{ id: "all", label: "All" }, { id: "signature", label: "Signature" }, { id: "minimal", label: "Essential" }, { id: "premium", label: "Limited" }].map((f) => (
                  <button key={f.id} onClick={() => setFilter(f.id)} style={{
                    padding: "6px 14px", borderRadius: 8, border: "none", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                    background: filter === f.id ? "rgba(124,58,237,0.14)" : "transparent",
                    color: filter === f.id ? "#c4b5fd" : "#6b7280",
                  }}>
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 18 }}>
              {filtered.map((p) => (
                <div key={p.id} onClick={() => openProduct(p)} style={{
                  cursor: "pointer", background: "#141416", borderRadius: 16, overflow: "hidden",
                  border: "1px solid rgba(255,255,255,0.06)", transition: "all 0.3s",
                }}>
                  <div style={{ background: `radial-gradient(circle at 50% 40%, ${p.color}aa, #0a0a0a)`, padding: "28px 0 12px", display: "flex", justifyContent: "center" }}>
                    <TShirtSVG shirtColor={p.color} text={p.text} textColor={p.textColor} fontStyle="800 normal" size={180} />
                  </div>
                  <div style={{ padding: "16px 20px 20px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#f5f5f5" }}>{p.name}</h3>
                      <span style={{ color: "#7c3aed", fontWeight: 700, fontSize: 15 }}>${p.price}</span>
                    </div>
                    <p style={{ margin: "6px 0 0", color: "#6b7280", fontSize: 12, lineHeight: 1.5 }}>{p.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div onClick={() => navigate("design")} style={{
              marginTop: 40, padding: "36px 28px", textAlign: "center", cursor: "pointer",
              background: "linear-gradient(135deg, rgba(124,58,237,0.08), rgba(236,72,153,0.06))",
              borderRadius: 20, border: "1px solid rgba(124,58,237,0.15)",
              transition: "all 0.3s",
            }}>
              <p style={{ fontSize: 22, fontWeight: 800, color: "#f5f5f5", marginBottom: 6 }}>Don't see what you want?</p>
              <p style={{ color: "#9ca3af", fontSize: 15, marginBottom: 20 }}>Design your own custom tee from scratch — ${CUSTOM_PRICE}</p>
              <Btn primary small>Open Designer</Btn>
            </div>
          </section>
        )}

        {view === "detail" && selectedProduct && (
          <ProductDetail product={selectedProduct} onBack={() => navigate("shop")} onAdd={addToCart} />
        )}

        {view === "design" && (
          <div style={{ animation: "fadeUp 0.4s ease-out" }}>
            <Designer onAdd={addToCart} />
          </div>
        )}

        {view === "checkout" && (
          <CheckoutPage
            cart={cart}
            onBack={() => navigate("shop")}
            onConfirm={handleCheckoutConfirm}
          />
        )}

        {view === "confirmed" && orderData && (
          <Confirmation order={orderData} onContinue={() => navigate("shop")} />
        )}

        {view === "about" && (
          <section style={{ animation: "fadeUp 0.4s ease-out", maxWidth: 620 }}>
            <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.02em", marginBottom: 24 }}>About Vision Lynk</h2>
            <div style={{ color: "#9ca3af", fontSize: 16, lineHeight: 1.8 }}>
              <p style={{ marginBottom: 18 }}>Vision Lynk is independent streetwear built on a simple idea: wear what you see. Every tee is designed in-house and printed on demand — no overproduction, no waste, no compromise.</p>
              <p style={{ marginBottom: 18 }}>We use premium cotton blanks and high-quality direct-to-garment printing to make sure every piece looks and feels right. From bold graphics to clean type, the collection covers ground.</p>
              <p style={{ marginBottom: 30 }}>Want something yours? Use the Design tool to create a custom tee from scratch.</p>
            </div>
            <div style={{ padding: "24px 28px", background: "#141416", borderRadius: 16, border: "1px solid rgba(255,255,255,0.06)", marginBottom: 32 }}>
              <h3 style={{ color: "#f5f5f5", fontSize: 15, fontWeight: 700, marginBottom: 16 }}>How It Works</h3>
              {["Browse the collection or design your own", "Choose size, color, and style", "Printed on premium heavyweight cotton", "Shipped direct to your door in 3-5 days"].map((t, i) => (
                <div key={i} style={{ display: "flex", gap: 14, alignItems: "baseline", marginBottom: i < 3 ? 12 : 0 }}>
                  <span style={{ color: "#7c3aed", fontWeight: 800, fontSize: 13 }}>0{i + 1}</span>
                  <span style={{ color: "#9ca3af", fontSize: 14 }}>{t}</span>
                </div>
              ))}
            </div>
            <Btn primary onClick={() => navigate("shop")}>Start Shopping</Btn>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer style={{ borderTop: "1px solid rgba(255,255,255,0.05)", padding: "28px 24px", textAlign: "center" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 10 }}>
          <div style={{ width: 22, height: 22, borderRadius: 5, background: "linear-gradient(135deg, #7c3aed, #ec4899)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 9, color: "white" }}>VL</div>
          <span style={{ fontWeight: 700, fontSize: 13, color: "#f5f5f5" }}>Vision<span style={{ color: "#7c3aed" }}>Lynk</span></span>
        </div>
        <p style={{ color: "#4b5563", fontSize: 11 }}>2026 Vision Lynk · All tees printed on demand · Premium quality guaranteed</p>
      </footer>

      <CartDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        cart={cart}
        dispatch={dispatch}
        onCheckout={() => navigate("checkout")}
      />

      <Toast message={toast.msg} visible={toast.visible} />
    </div>
  );
}
