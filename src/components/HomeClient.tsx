"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, ArrowRight, Play, Maximize2 } from "lucide-react";
import type { Category, Project, SiteSettings, VideoItem } from "@/lib/types";
import { useBooking } from "./BookingContext";
import { Lightbox, type LightboxSlide } from "./Lightbox";
import { ArchivalFrame } from "./ArchivalFrame";
import { BrandLogo } from "./BrandLogo";

const CLIENT_REVIEW_SCREENSHOTS = [
  {
    url: "/uploads/images/review-01.webp",
    alt: "Verified WhatsApp client review from Ify Divine for Teshow-Clickss",
    label: "Ify Divine · Portrait Session",
  },
  {
    url: "/uploads/images/review-02.webp",
    alt: "Verified WhatsApp client review from Bolanle for Teshow-Clickss",
    label: "Bolanle · Studio Portraits",
  },
  {
    url: "/uploads/images/review-03.webp",
    alt: "Verified WhatsApp client review after lifestyle gallery delivery",
    label: "Lifestyle Delivery · Lagos",
  },
  {
    url: "/uploads/images/review-04.webp",
    alt: "Verified WhatsApp client thank-you note after photography session",
    label: "Session Feedback · Lagos",
  },
  {
    url: "/uploads/images/review-05.webp",
    alt: "Verified WhatsApp client reaction to Teshow-Clickss cover photography",
    label: "Client Reaction · Cover Frame",
  },
];

interface HomeClientProps {
  settings: SiteSettings;
  featuredProjects: Project[];
  categories: Category[];
  btsVideos: VideoItem[];
}

export function HomeClient({
  settings,
  featuredProjects,
  categories,
  btsVideos,
}: HomeClientProps) {
  const { openBooking } = useBooking();
  const [activeCatIdx, setActiveCatIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [reviewLightboxIdx, setReviewLightboxIdx] = useState<number | null>(
    null
  );

  const reviewSlides: LightboxSlide[] = CLIENT_REVIEW_SCREENSHOTS.map((r) => ({
    url: r.url,
    alt: r.alt,
    caption: r.label,
    projectTitle: "TESHOW-CLICKSS — Verified Client Review",
  }));

  const lightboxSlides: LightboxSlide[] = featuredProjects
    .filter((p) => Boolean(p.cover_image_url))
    .map((p) => ({
      url: p.cover_image_url,
      alt: p.title,
      caption: p.description,
      projectTitle: p.title,
      projectSlug: p.slug,
    }));

  const activeCategory = categories[activeCatIdx] || categories[0];

  return (
    <div className="bg-[#F6F4EF] text-[#121110]">
      {/* =====================================================================
          A. CINEMATIC OPENING EXPERIENCE (Mobile-First 100svh + Desktop Editorial)
         ===================================================================== */}
      <section className="relative min-h-[100svh] w-full overflow-hidden bg-[#0C0B0A] text-[#F4F1EA] flex flex-col justify-end">
        {settings.hero_video_url ? (
          <video
            className="absolute inset-0 h-full w-full object-cover opacity-80"
            src={settings.hero_video_url}
            poster={settings.hero_poster_url || undefined}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
          />
        ) : settings.hero_poster_url ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={settings.hero_poster_url}
            alt={`${settings.brand_name} — Featured Photography`}
            className="absolute inset-0 h-full w-full object-cover opacity-80 animate-hero-drift"
          />
        ) : (
          <div
            className="absolute inset-0 hero-darkroom-atmosphere film-grain"
            aria-hidden="true"
          />
        )}

        {/* Editorial readability vignette */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0C0B0A]/92 via-[#0C0B0A]/35 to-[#0C0B0A]/45"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 pb-24 md:pb-16 lg:pb-20 pt-28">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl"
          >
            <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[#E5C9A8] mb-4 sm:mb-5">
              {settings.location_text || "Lagos, Nigeria"} &mdash; @teeshow_clickss
            </p>
            <h1
              className="text-[2.85rem] sm:text-7xl lg:text-[5.5rem] leading-[0.96] tracking-[-0.02em] font-normal text-[#F4F1EA]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {settings.hero_headline}
            </h1>
            <p className="mt-5 sm:mt-6 max-w-xl text-sm sm:text-base text-[#D6D0C6] leading-relaxed font-light">
              {settings.hero_subheadline}
            </p>

            {/* Full-width thumb-friendly buttons on mobile, inline on sm+ */}
            <div className="mt-8 sm:mt-9 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
              <Link
                href="/portfolio"
                id="hero-explore-work"
                className="inline-flex items-center justify-center gap-3 bg-[#F4F1EA] text-[#0C0B0A] hover:bg-[#A66A38] hover:text-white px-7 py-4 sm:py-3.5 text-xs font-mono uppercase tracking-[0.2em] transition-colors"
              >
                Explore the Work
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                id="hero-book-session"
                onClick={() => openBooking()}
                className="inline-flex items-center justify-center gap-2.5 border border-white/40 text-[#F4F1EA] hover:border-white hover:bg-white/10 px-7 py-4 sm:py-3.5 text-xs font-mono uppercase tracking-[0.2em] transition-colors cursor-pointer"
              >
                Book a Session
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>

          <div className="mt-10 sm:mt-12 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-white/60">
            <span className="truncate">
              {categories.map((c) => c.name).join(" · ")}
            </span>
            <span className="hidden sm:inline">Scroll to enter the archive</span>
          </div>
        </div>
      </section>

      {/* =====================================================================
          B. FEATURED PORTFOLIO — ASYMMETRICAL EDITORIAL COMPOSITION
         ===================================================================== */}
      <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-16 sm:py-24 lg:py-36">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-8 sm:pb-12 border-b border-black/10">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#A66A38]">
              01 / Selected Commissions
            </p>
            <h2
              className="mt-2.5 text-4xl sm:text-5xl lg:text-6xl font-normal tracking-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Featured <span className="italic">Exhibition</span>
            </h2>
          </div>
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#121110] hover:text-[#A66A38] transition-colors"
          >
            View All Work <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="mt-10 sm:mt-14 space-y-12 sm:space-y-16 lg:space-y-24">
          {featuredProjects
            .slice(0, 4)
            .reduce<Project[][]>((rows, item, i) => {
              if (i % 2 === 0) rows.push([item]);
              else rows[rows.length - 1].push(item);
              return rows;
            }, [])
            .map((pair, rowIdx) => (
              <div
                key={rowIdx}
                className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start"
              >
                {pair.map((project, colIdx) => {
                  const isWide = (rowIdx + colIdx) % 2 === 0;
                  const colSpan = isWide ? "lg:col-span-7" : "lg:col-span-5";
                  const topOffset = !isWide ? "lg:mt-20" : "";
                  const plateNumber = featuredProjects.findIndex(
                    (p) => p.id === project.id
                  );
                  const slideIndex = lightboxSlides.findIndex(
                    (s) => s.projectSlug === project.slug
                  );

                  return (
                    <motion.article
                      key={project.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.12 }}
                      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                      className={`${colSpan} ${topOffset} group`}
                    >
                      <div className="relative overflow-hidden bg-[#EAE6DD]">
                        <Link
                          href={`/portfolio/${project.slug}`}
                          className="block"
                        >
                          <ArchivalFrame
                            src={project.cover_image_url}
                            alt={project.title}
                            label={`Plate ${String(plateNumber + 1).padStart(2, "0")} · ${
                              project.category_name || "Archive"
                            }`}
                            sublabel="Import @teeshow_clickss Photos in /admin"
                            aspectClass={
                              isWide
                                ? "aspect-[4/5] sm:aspect-[4/3]"
                                : "aspect-[4/5]"
                            }
                            imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                          />
                        </Link>
                        {slideIndex >= 0 && (
                          <button
                            type="button"
                            onClick={() => setLightboxIdx(slideIndex)}
                            aria-label={`Inspect ${project.title} full screen`}
                            className="absolute bottom-3.5 right-3.5 bg-[#0C0B0A]/80 text-white p-2.5 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                          >
                            <Maximize2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-black/10 pt-4">
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#6B655C]">
                            Plate {String(plateNumber + 1).padStart(2, "0")} &middot;{" "}
                            {project.category_name || "Editorial"}
                          </p>
                          <Link
                            href={`/portfolio/${project.slug}`}
                            className="mt-1 block text-2xl sm:text-3xl tracking-tight group-hover:text-[#A66A38] transition-colors"
                            style={{ fontFamily: "var(--font-display)" }}
                          >
                            {project.title}
                          </Link>
                        </div>
                        <Link
                          href={`/portfolio/${project.slug}`}
                          className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#6B655C] hover:text-[#121110] shrink-0 inline-flex items-center gap-1 py-1"
                        >
                          Open <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            ))}
        </div>
      </section>

      {/* =====================================================================
          C. CATEGORY DISCOVERY — MOBILE SWIPE CAROUSEL + DESKTOP SPLIT INDEX
         ===================================================================== */}
      {categories.length > 0 && (
        <section className="bg-[#EAE6DD] border-y border-black/10 py-16 sm:py-24 lg:py-32">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <div className="mb-8 sm:mb-12 flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#A66A38]">
                  02 / Disciplines
                </p>
                <h2
                  className="mt-2.5 text-4xl sm:text-5xl font-normal tracking-tight"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Explore by <span className="italic">Category</span>
                </h2>
              </div>
              <span className="lg:hidden font-mono text-[10px] uppercase tracking-[0.2em] text-[#6B655C]">
                Swipe &rarr;
              </span>
            </div>

            {/* Mobile horizontal swipeable editorial cards (< lg) */}
            <div className="lg:hidden -mx-5 px-5 flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2">
              {categories.map((cat, idx) => (
                <Link
                  key={cat.id}
                  href={`/portfolio?category=${cat.slug}`}
                  className="snap-start shrink-0 w-[78vw] max-w-[310px] block group"
                >
                  <ArchivalFrame
                    src={cat.cover_image_url}
                    alt={cat.name}
                    label={`0${idx + 1} / Discipline`}
                    sublabel="@teeshow_clickss"
                    aspectClass="aspect-[4/5]"
                    theme="dark"
                  />
                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <h3
                      className="text-2xl text-[#121110]"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {cat.name}
                    </h3>
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6B655C] inline-flex items-center gap-1">
                      Explore <ArrowUpRight className="w-3 h-3" />
                    </span>
                  </div>
                  {cat.description && (
                    <p className="mt-1 text-xs text-[#3F3B36] line-clamp-2 leading-relaxed">
                      {cat.description}
                    </p>
                  )}
                </Link>
              ))}
            </div>

            {/* Desktop interactive split discipline index (lg+) */}
            <div className="hidden lg:grid lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6 divide-y divide-black/10 border-y border-black/10">
                {categories.map((cat, idx) => {
                  const isActive = idx === activeCatIdx;
                  return (
                    <div
                      key={cat.id}
                      onMouseEnter={() => setActiveCatIdx(idx)}
                      onFocus={() => setActiveCatIdx(idx)}
                      className="py-6 group"
                    >
                      <Link
                        href={`/portfolio?category=${cat.slug}`}
                        className="flex items-center justify-between gap-4"
                      >
                        <div className="flex items-baseline gap-5">
                          <span className="font-mono text-xs text-[#6B655C]">
                            0{idx + 1}
                          </span>
                          <span
                            className={`text-4xl transition-all ${
                              isActive
                                ? "text-[#121110] italic translate-x-1"
                                : "text-[#3F3B36] group-hover:text-[#121110]"
                            }`}
                            style={{ fontFamily: "var(--font-display)" }}
                          >
                            {cat.name}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#6B655C] group-hover:text-[#A66A38]">
                          {cat.project_count ?? 0} Series
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </Link>
                      {isActive && cat.description && (
                        <p className="mt-3 pl-9 text-sm text-[#3F3B36] max-w-lg leading-relaxed">
                          {cat.description}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="lg:col-span-6">
                {activeCategory && (
                  <Link
                    href={`/portfolio?category=${activeCategory.slug}`}
                    className="block relative overflow-hidden max-h-[620px] mx-auto"
                  >
                    <ArchivalFrame
                      src={activeCategory.cover_image_url}
                      alt={activeCategory.name}
                      label="Curated Discipline"
                      sublabel="Upload @teeshow_clickss Cover in /admin"
                      aspectClass="aspect-[4/5]"
                      theme="dark"
                    />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          D. BEHIND THE SCENES & MOTION REELS
         ===================================================================== */}
      {btsVideos.length > 0 && (
        <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-16 sm:py-24 lg:py-32 border-b border-black/10">
          <div className="mb-10">
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#A66A38]">
              In Motion / Behind the Lens
            </p>
            <h2
              className="mt-2.5 text-4xl sm:text-5xl font-normal tracking-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Process &amp; <span className="italic">Film Reels</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10">
            {btsVideos.map((v) => (
              <div key={v.id} className="space-y-3">
                <div className="relative bg-[#0C0B0A] aspect-video overflow-hidden">
                  <video
                    src={v.video_url}
                    poster={v.poster_url || settings.hero_poster_url || undefined}
                    controls
                    playsInline
                    preload="metadata"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <h3
                    className="text-2xl"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {v.title}
                  </h3>
                  <Play className="w-4 h-4 text-[#A66A38]" />
                </div>
                {v.description && (
                  <p className="text-sm text-[#6B655C]">{v.description}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* =====================================================================
          E. ABOUT PREVIEW
         ===================================================================== */}
      <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-16 sm:py-24 lg:py-36">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-5">
            <ArchivalFrame
              src={settings.about_image_url}
              alt={settings.brand_name}
              label="03 / Portrait"
              sublabel="Upload Photographer Portrait in /admin"
              aspectClass="aspect-[4/5]"
            />
          </div>

          <div className="lg:col-span-7 space-y-5 sm:space-y-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#A66A38]">
              03 / The Practice
            </p>
            <h2
              className="text-4xl sm:text-5xl lg:text-6xl font-normal leading-[1.04] tracking-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {settings.about_headline}
            </h2>
            <p className="text-sm sm:text-base text-[#3F3B36] leading-relaxed max-w-2xl">
              {settings.about_body}
            </p>
            <blockquote
              className="border-l-2 border-[#A66A38] pl-5 py-1 italic text-lg sm:text-xl text-[#121110]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              &ldquo;{settings.about_philosophy}&rdquo;
            </blockquote>
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#121110] hover:text-[#A66A38] transition-colors py-1"
              >
                Read the Full Story <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          E2. CLIENT REFLECTIONS — BRANDED TEESHOW CLICKS REVIEW FRAMES
         ===================================================================== */}
      <section className="bg-[#EAE6DD] border-t border-black/10 py-16 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="flex items-end justify-between gap-4 pb-8 sm:pb-10 border-b border-black/10">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#A66A38]">
                04 / Verified Client Reviews
              </p>
              <h2
                className="mt-2.5 text-3xl sm:text-5xl font-normal tracking-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Memories <span className="italic">Remembered</span>
              </h2>
            </div>
            <span className="md:hidden font-mono text-[10px] uppercase tracking-[0.2em] text-[#6B655C]">
              Swipe &rarr;
            </span>
          </div>

          {/* Mobile horizontal swipe carousel (< md) + Desktop editorial grid (md+) */}
          <div className="mt-10 -mx-5 px-5 md:mx-0 md:px-0 flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar pb-2 md:pb-0">
            {CLIENT_REVIEW_SCREENSHOTS.map((review, idx) => (
              <figure
                key={review.url}
                className="snap-start shrink-0 w-[84vw] max-w-[340px] md:w-auto md:max-w-none bg-[#0C0B0A] text-[#F4F1EA] border border-white/15 flex flex-col justify-between shadow-sm group"
              >
                {/* Branded Teeshow Clicks Logo Frame Header */}
                <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between gap-3 bg-[#141210]">
                  <BrandLogo
                    logoUrl={settings.logo_url}
                    brandName={settings.brand_name}
                    variant="light"
                    size="sm"
                  />
                  <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#E5C9A8]">
                    Verified &middot; 0{idx + 1}
                  </span>
                </div>

                {/* Real Client WhatsApp Screenshot framed in matte obsidian */}
                <button
                  type="button"
                  onClick={() => setReviewLightboxIdx(idx)}
                  aria-label={`Enlarge ${review.label}`}
                  className="relative p-3 sm:p-4 bg-[#0C0B0A] flex-1 flex items-center justify-center cursor-zoom-in text-left"
                >
                  <div className="relative w-full overflow-hidden border border-white/10 bg-[#121110]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={review.url}
                      alt={review.alt}
                      loading="lazy"
                      className="w-full h-auto max-h-[360px] object-contain mx-auto transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  </div>
                  <span className="absolute bottom-6 right-6 bg-[#0C0B0A]/85 border border-white/15 text-white p-2 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </span>
                </button>

                {/* Branded Tagline Footer Bar */}
                <figcaption className="px-4 py-3 border-t border-white/10 bg-[#141210] flex items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-[#A69F95]">
                  <span className="truncate text-[#F4F1EA]">{review.label}</span>
                  <span className="shrink-0 text-[#A66A38]">@teeshow_clickss</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          F. BOOKING CONVERSION SECTION
         ===================================================================== */}
      <section className="bg-[#0C0B0A] text-[#F4F1EA] py-16 sm:py-24 lg:py-32 border-t border-white/10">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="max-w-3xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#A66A38]">
              Commissions &amp; Bookings
            </p>
            <h2
              className="mt-4 text-4xl sm:text-6xl lg:text-7xl font-normal leading-[0.98] tracking-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {settings.booking_headline}
            </h2>
            <p className="mt-5 sm:mt-6 text-sm sm:text-base text-[#A69F95] leading-relaxed max-w-xl">
              {settings.booking_subheadline}
            </p>
            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-4 sm:gap-5">
              <button
                type="button"
                id="closing-book-session"
                onClick={() => openBooking()}
                className="inline-flex items-center justify-center gap-3 bg-[#F4F1EA] text-[#0C0B0A] hover:bg-[#A66A38] hover:text-white px-8 py-4 text-xs font-mono uppercase tracking-[0.22em] transition-colors cursor-pointer"
              >
                Book Your Session
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <Link
                href="/services"
                className="inline-flex items-center justify-center sm:justify-start gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#A69F95] hover:text-white transition-colors py-2"
              >
                Explore Services <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Lightbox
        slides={lightboxSlides}
        index={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />

      <Lightbox
        slides={reviewSlides}
        index={reviewLightboxIdx}
        onClose={() => setReviewLightboxIdx(null)}
        onChangeIndex={setReviewLightboxIdx}
      />
    </div>
  );
}
