/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        vl: {
          bg: "#0a0a0a",
          card: "#141416",
          border: "rgba(255,255,255,0.06)",
          violet: "#7c3aed",
          "violet-light": "#c4b5fd",
          pink: "#ec4899",
          text: "#f5f5f5",
          muted: "#9ca3af",
          dim: "#6b7280",
          subtle: "#4b5563",
        },
      },
      fontFamily: {
        display: ["Space Grotesk", "system-ui", "sans-serif"],
      },
      borderRadius: {
        vl: "16px",
      },
    },
  },
  plugins: [],
};
