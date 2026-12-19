import type { Metadata, Viewport } from "next";
import { Hind_Siliguri, Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});
const hind = Hind_Siliguri({
  variable: "--font-hind",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// On Vercel, fall back to the project's production domain (set automatically at build time).
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Ruper Rahossho | রূপের রহস্য — Authentic Skincare & Cosmetics in Bangladesh",
    template: "%s | Ruper Rahossho",
  },
  description:
    "Ruper Rahossho (রূপের রহস্য) — 100% authentic skincare and cosmetics delivered across Bangladesh. Cash on delivery, bKash & Nagad accepted.",
  openGraph: {
    type: "website",
    siteName: "Ruper Rahossho",
    locale: "en_BD",
  },
};

export const viewport: Viewport = {
  themeColor: "#8e3b55",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} ${hind.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
