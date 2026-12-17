import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "./globals.css";
import { AppProviders } from "@/components/app-providers";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://pixora.vercel.app"),
  title: {
    default: "Pixora — Discover. Inspire. Create.",
    template: "%s · Pixora",
  },
  description:
    "Pixora is a premium visual discovery platform. Search, explore and download millions of inspiring images and videos from authorized sources.",
  keywords: ["images", "videos", "stock photos", "visual discovery", "wallpapers", "photography"],
  openGraph: {
    title: "Pixora — Discover. Inspire. Create.",
    description:
      "Explore millions of inspiring images and videos. Find the perfect visual for every idea.",
    siteName: "Pixora",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pixora — Discover. Inspire. Create.",
    description: "Explore millions of inspiring images and videos.",
  },
  icons: { icon: "/icon.svg" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-canvas text-ink antialiased">
        <AppProviders>
          <SiteNav />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </AppProviders>
      </body>
    </html>
  );
}
