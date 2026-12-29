// web/app/layout.tsx
import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";

const title = "هما | هکاتون استعدادهای خلاق";
const description = "هما هکاتون دانشجویی هوش مصنوعی است: ۲۴ دانشجوی خلاق روی چالش واقعی یک کسب‌وکار کار می‌کنند.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: { default: title, template: "%s | هما" },
  description,
  openGraph: { title, description, locale: "fa_IR", type: "website", siteName: "هما" },
  twitter: { card: "summary_large_image", title, description },
};
export const viewport: Viewport = { themeColor: "#070b22" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  await connection(); // the CSP nonce is new for every response, so no page may be prerendered
  return (
    <html lang="fa" dir="rtl" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
