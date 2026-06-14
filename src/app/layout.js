import "./globals.css";

export const metadata = {
  title: "Vision Lynk | Custom Streetwear",
  description:
    "Premium custom tees — shop the collection or design your own from scratch. Every piece printed and shipped direct to you.",
  openGraph: {
    title: "Vision Lynk",
    description: "Custom streetwear. Print on demand.",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{ margin: 0, background: "#0a0a0a" }}>{children}</body>
    </html>
  );
}
