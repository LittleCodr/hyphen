import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { Footer } from "@/components/layout/Footer";
import { WelcomePrivilegePopup } from "@/components/marketing/WelcomePrivilegePopup";
import { FlyToCartProvider } from "@/components/interactions/FlyToCart";
import {
  buildOrganizationSchema,
  buildWebsiteSchema,
} from "@/lib/seo/jsonld";
import { SITE_URL } from "@/lib/seo/metadata";

const lexendExa = localFont({
  src: [
    { path: "./fonts/lexend-exa-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/lexend-exa-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/lexend-exa-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-lexend-exa",
  display: "swap",
});

const poppins = localFont({
  src: [
    { path: "./fonts/poppins-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/poppins-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/poppins-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/poppins-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-poppins",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#121212",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "HYPHEN Skincare & Products | Official Brand Store (Co-Founded by Kriti Sanon)",
    template: "%s | HYPHEN",
  },
  description:
    "Shop authentic HYPHEN skincare co-founded by Kriti Sanon (Kreative Beauty Pvt. Ltd.): Vitamin C serums, SPF 70+ sunscreens, ceramide barrier creams, and peptide lip care.",
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "48x48 32x32 16x16", type: "image/x-icon" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    other: [
      {
        rel: "mask-icon",
        url: "/safari-pinned-tab.svg",
        color: "#121212",
      },
    ],
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "HYPHEN",
    title: "Hyphen: Skincare by Kriti Sanon",
    description:
      "Hyphen, co-founded by Kriti Sanon, brings result-driven skincare solutions in every bottle.",
    images: ["/assets/brand/identity/og-image.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/assets/brand/identity/og-image.jpg"],
  },
  verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION }
    : undefined,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${lexendExa.variable} ${poppins.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([buildOrganizationSchema(), buildWebsiteSchema()]),
          }}
        />
        <AuthProvider>
          <ToastProvider>
            <WishlistProvider>
              <CartProvider>
                <FlyToCartProvider>
                <a
                  href="#main-content"
                  className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-[#121212] focus:px-4 focus:py-2 focus:text-xs focus:text-white"
                >
                  Skip to main content
                </a>
                <SmoothScrollProvider />
                <AnnouncementBar />
                <SiteHeader />
                <CartDrawer />
                <main id="main-content" className="min-w-0 w-full flex-1 overflow-x-clip">
                  {children}
                </main>
                <Footer />
                <WelcomePrivilegePopup />
                </FlyToCartProvider>
              </CartProvider>
            </WishlistProvider>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
