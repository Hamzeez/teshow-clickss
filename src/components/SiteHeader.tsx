"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { BrandLogo } from "./BrandLogo";
import { useBooking } from "./BookingContext";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const { openBooking } = useBooking();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHome = pathname === "/";
  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (isAdmin) return null;

  const useLightText = isHome && !scrolled && !mobileOpen;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled || !isHome
            ? "bg-[#F6F4EF]/95 backdrop-blur-md border-b border-black/10"
            : "bg-gradient-to-b from-black/55 via-black/20 to-transparent"
        }`}
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 h-20 flex items-center justify-between">
          <Link
            href="/"
            className="focus-visible:outline-offset-4"
            aria-label={`${settings.brand_name} Home`}
          >
            <BrandLogo
              logoUrl={settings.logo_url}
              brandName={settings.brand_name}
              variant={useLightText ? "light" : "dark"}
              size="sm"
            />
          </Link>

          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-8 lg:gap-10"
          >
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-xs font-mono uppercase tracking-[0.2em] transition-colors relative py-1 ${
                    useLightText
                      ? active
                        ? "text-white"
                        : "text-white/75 hover:text-white"
                      : active
                      ? "text-[#121110]"
                      : "text-[#6B655C] hover:text-[#121110]"
                  }`}
                >
                  {link.label}
                  {active && (
                    <span
                      className={`absolute left-0 right-0 -bottom-0.5 h-[1px] ${
                        useLightText ? "bg-white" : "bg-[#A66A38]"
                      }`}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <button
              type="button"
              id="nav-book-session"
              onClick={() => openBooking()}
              className={`inline-flex items-center gap-2 px-5 py-2.5 text-[11px] font-mono uppercase tracking-[0.2em] transition-colors cursor-pointer ${
                useLightText
                  ? "bg-[#F4F1EA] text-[#0C0B0A] hover:bg-[#A66A38] hover:text-white"
                  : "bg-[#121110] text-[#F6F4EF] hover:bg-[#A66A38]"
              }`}
            >
              Book a Session
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className={`md:hidden p-2.5 -mr-2 ${
              useLightText ? "text-white" : "text-[#121110]"
            }`}
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Full-screen Editorial Mobile Menu */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0C0B0A] text-[#F4F1EA] flex flex-col justify-between p-6 sm:p-10"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div className="flex items-center justify-between">
            <BrandLogo
              logoUrl={settings.logo_url}
              brandName={settings.brand_name}
              variant="light"
              size="sm"
            />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="p-2.5 text-[#A69F95] hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <nav className="flex flex-col gap-5 my-auto">
            {NAV_LINKS.map((link, idx) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-baseline gap-4 group"
              >
                <span className="font-mono text-xs text-[#A66A38]">
                  0{idx + 1}
                </span>
                <span
                  className="text-4xl sm:text-5xl tracking-tight group-hover:italic transition-all"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {link.label}
                </span>
              </Link>
            ))}
          </nav>

          <div className="space-y-5 border-t border-white/10 pt-6">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openBooking();
              }}
              className="w-full flex items-center justify-center gap-2 bg-[#F4F1EA] text-[#0C0B0A] py-4 text-xs font-mono uppercase tracking-[0.2em]"
            >
              Book a Session via WhatsApp
              <ArrowUpRight className="w-4 h-4" />
            </button>
            <div className="flex items-center justify-between text-xs font-mono uppercase tracking-[0.16em] text-[#A69F95]">
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white"
              >
                Instagram
              </a>
              <a
                href={settings.tiktok_url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white"
              >
                TikTok
              </a>
              <span>{settings.location_text}</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
