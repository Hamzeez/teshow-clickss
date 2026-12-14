"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import type { Category, SiteSettings } from "@/lib/types";
import { BrandLogo } from "./BrandLogo";
import { useBooking } from "./BookingContext";

export function SiteFooter({
  settings,
  categories,
}: {
  settings: SiteSettings;
  categories: Category[];
}) {
  const pathname = usePathname();
  const { openBooking } = useBooking();

  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="bg-[#0C0B0A] text-[#F4F1EA] border-t border-white/10">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 pt-14 pb-28 md:py-20 lg:py-24">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-8 pb-16 border-b border-white/10">
          <div className="md:col-span-5 space-y-5">
            <BrandLogo
              logoUrl={settings.logo_url}
              brandName={settings.brand_name}
              variant="light"
              size="md"
            />
            <p className="text-sm text-[#A69F95] max-w-sm leading-relaxed">
              {settings.footer_tagline}
            </p>
            {settings.location_text && (
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#A66A38]">
                Based in {settings.location_text}
              </p>
            )}
          </div>

          <div className="md:col-span-2 space-y-4">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#A69F95]">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-[#A66A38] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/portfolio"
                  className="hover:text-[#A66A38] transition-colors"
                >
                  Portfolio
                </Link>
              </li>
              <li>
                <Link
                  href="/services"
                  className="hover:text-[#A66A38] transition-colors"
                >
                  Services
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-[#A66A38] transition-colors"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-[#A66A38] transition-colors"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-4">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#A69F95]">
              Disciplines
            </h3>
            <ul className="space-y-2.5 text-sm">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/portfolio?category=${cat.slug}`}
                    className="hover:text-[#A66A38] transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-4">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#A69F95]">
              Connect &amp; Book
            </h3>
            <div className="flex flex-col items-start gap-3 text-sm">
              <button
                type="button"
                onClick={() => openBooking()}
                className="inline-flex items-center gap-1.5 text-[#F4F1EA] hover:text-[#A66A38] transition-colors cursor-pointer"
              >
                WhatsApp Booking Enquiry <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#A69F95] hover:text-white transition-colors"
              >
                Instagram (@teeshow_clickss){" "}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={settings.tiktok_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#A69F95] hover:text-white transition-colors"
              >
                TikTok (@teeshow_clicks){" "}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              {settings.business_email && (
                <a
                  href={`mailto:${settings.business_email}`}
                  className="text-[#A69F95] hover:text-white transition-colors"
                >
                  {settings.business_email}
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A69F95]">
          <p>
            &copy; {new Date().getFullYear()} {settings.brand_name}. All
            photographs and visual rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms
            </Link>
            <Link
              href="/admin"
              className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/30 hover:text-white/70 transition-colors"
            >
              Studio Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
