import type { Metadata } from "next";
import {
  Instrument_Serif,
  Manrope,
  JetBrains_Mono,
  Caveat,
} from "next/font/google";
import "./globals.css";
import { getSiteSettings, listCategories, listServices } from "@/lib/db";
import { BookingProvider } from "@/components/BookingContext";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { MobileBottomBar } from "@/components/MobileBottomBar";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-caveat",
  display: "swap",
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = getSiteSettings();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: settings.seo_title,
      template: `%s | ${settings.brand_name}`,
    },
    description: settings.seo_description,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      siteName: settings.brand_name,
      title: settings.seo_title,
      description: settings.seo_description,
      images: settings.hero_poster_url
        ? [{ url: settings.hero_poster_url, width: 1600, height: 900, alt: settings.brand_name }]
        : [],
    },
    twitter: {
      card: "summary_large_image",
      title: settings.seo_title,
      description: settings.seo_description,
      images: settings.hero_poster_url ? [settings.hero_poster_url] : [],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = getSiteSettings();
  const categories = listCategories(true);
  const services = listServices(true);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: settings.brand_name,
    description: settings.seo_description,
    url: siteUrl,
    image: settings.hero_poster_url
      ? `${siteUrl}${settings.hero_poster_url}`
      : undefined,
    areaServed: settings.location_text || undefined,
    sameAs: [settings.instagram_url, settings.tiktok_url].filter(Boolean),
  };

  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${manrope.variable} ${jetbrainsMono.variable} ${caveat.variable}`}
    >
      <body className="min-h-screen flex flex-col antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <BookingProvider settings={settings} services={services}>
          <SiteHeader settings={settings} />
          <main className="flex-1">{children}</main>
          <SiteFooter settings={settings} categories={categories} />
          <MobileBottomBar />
        </BookingProvider>
      </body>
    </html>
  );
}
