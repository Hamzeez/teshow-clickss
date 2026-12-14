import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getSiteSettings, listCategories } from "@/lib/db";
import { AboutCtaButton } from "@/components/AboutCtaButton";
import { ArchivalFrame } from "@/components/ArchivalFrame";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About",
  description:
    "Discover the creative philosophy, approach, and disciplines behind Teshow-Clickss photography.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const settings = getSiteSettings();
  const categories = listCategories(true);

  return (
    <div className="pt-28 sm:pt-32 pb-24 lg:pb-36 bg-[#F6F4EF] min-h-screen">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="max-w-4xl pb-10 sm:pb-14 border-b border-black/10">
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#A66A38]">
            About {settings.brand_name}
          </p>
          <h1
            className="mt-2.5 text-4xl sm:text-6xl lg:text-7xl font-normal tracking-tight leading-[0.98]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {settings.about_headline}
          </h1>
        </div>

        <div className="mt-12 sm:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-5">
            <ArchivalFrame
              src={settings.about_image_url}
              alt={settings.brand_name}
              label="The Photographer"
              sublabel="Upload Portrait in /admin"
              aspectClass="aspect-[4/5]"
            />
            {settings.location_text && (
              <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.2em] text-[#6B655C]">
                Practice Base &mdash; {settings.location_text}
              </p>
            )}
          </div>

          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-5 text-base sm:text-lg text-[#3F3B36] leading-relaxed">
              <p>{settings.about_body}</p>
            </div>

            <blockquote
              className="border-l-2 border-[#A66A38] pl-6 py-2 text-2xl sm:text-3xl italic text-[#121110] leading-snug"
              style={{ fontFamily: "var(--font-display)" }}
            >
              &ldquo;{settings.about_philosophy}&rdquo;
            </blockquote>

            <div className="pt-6 border-t border-black/10 grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div>
                <h2 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#A66A38] mb-3">
                  Areas of Focus
                </h2>
                <ul className="space-y-2 text-sm text-[#121110]">
                  {categories.map((c) => (
                    <li key={c.id} className="flex items-center justify-between border-b border-black/10 pb-2">
                      <span>{c.name}</span>
                      <Link
                        href={`/portfolio?category=${c.slug}`}
                        className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6B655C] hover:text-[#A66A38]"
                      >
                        View
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#A66A38] mb-3">
                  The Client Experience
                </h2>
                <p className="text-sm text-[#3F3B36] leading-relaxed">
                  Every commission begins with a direct conversation on WhatsApp
                  to understand your vision, setting, wardrobe or brand goals.
                  On set, direction stays calm, collaborative and unhurried —
                  followed by careful colour grading and digital delivery.
                </p>
              </div>
            </div>

            <div className="pt-6 flex flex-wrap items-center gap-5">
              <AboutCtaButton />
              <Link
                href="/portfolio"
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#121110] hover:text-[#A66A38]"
              >
                Explore the Portfolio <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-[0.2em] text-[#6B655C] hover:text-[#121110]"
              >
                Instagram <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
