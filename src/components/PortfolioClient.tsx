"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Maximize2 } from "lucide-react";
import type { Category, Project } from "@/lib/types";
import { Lightbox, type LightboxSlide } from "./Lightbox";
import { ArchivalFrame } from "./ArchivalFrame";

interface PortfolioClientProps {
  categories: Category[];
  projects: Project[];
  initialCategory?: string;
}

export function PortfolioClient({
  categories,
  projects,
  initialCategory = "",
}: PortfolioClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedSlug, setSelectedSlug] = useState(
    searchParams.get("category") || initialCategory || "all"
  );
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const filteredProjects = useMemo(() => {
    if (!selectedSlug || selectedSlug === "all") return projects;
    return projects.filter((p) => p.category_slug === selectedSlug);
  }, [projects, selectedSlug]);

  const lightboxSlides: LightboxSlide[] = useMemo(
    () =>
      filteredProjects
        .filter((p) => Boolean(p.cover_image_url))
        .map((p) => ({
          url: p.cover_image_url,
          alt: p.title,
          caption: p.description,
          projectTitle: p.title,
          projectSlug: p.slug,
        })),
    [filteredProjects]
  );

  const handleSelectCategory = (slug: string) => {
    setSelectedSlug(slug);
    const nextUrl = slug === "all" ? "/portfolio" : `/portfolio?category=${slug}`;
    router.replace(nextUrl, { scroll: false });
  };

  return (
    <div className="pt-28 sm:pt-32 pb-24 lg:pb-36 bg-[#F6F4EF] min-h-screen">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="max-w-3xl pb-8 sm:pb-12">
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#A66A38]">
            Capturing Moments, Creating Memories &middot; @teeshow_clickss
          </p>
          <h1
            className="mt-2.5 text-4xl sm:text-6xl lg:text-7xl font-normal tracking-tight leading-[0.98]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Selected <span className="italic">Portfolio</span>
          </h1>
          <p className="mt-4 sm:mt-5 text-sm sm:text-base text-[#3F3B36] max-w-xl leading-relaxed">
            Explore commissions across portraits, live events, headshots,
            graduation milestones, lifestyle and brand storytelling. Select any
            collection to view the full series.
          </p>
        </div>

        {/* Single-row horizontally scrollable touch filter strip on mobile, clean bar on desktop */}
        <div
          role="tablist"
          aria-label="Filter portfolio by category"
          className="-mx-5 px-5 sm:mx-0 sm:px-0 flex items-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar border-y border-black/10 py-4 mb-10 sm:mb-14"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedSlug === "all"}
            onClick={() => handleSelectCategory("all")}
            className={`shrink-0 font-mono text-xs uppercase tracking-[0.2em] py-1.5 transition-colors cursor-pointer relative ${
              selectedSlug === "all"
                ? "text-[#121110]"
                : "text-[#6B655C] hover:text-[#121110]"
            }`}
          >
            All Work ({projects.length})
            {selectedSlug === "all" && (
              <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#A66A38]" />
            )}
          </button>

          {categories.map((cat) => {
            const active = selectedSlug === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectCategory(cat.slug)}
                className={`shrink-0 font-mono text-xs uppercase tracking-[0.2em] py-1.5 transition-colors cursor-pointer relative ${
                  active
                    ? "text-[#121110]"
                    : "text-[#6B655C] hover:text-[#121110]"
                }`}
              >
                {cat.name}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#A66A38]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Editorial Masonry Grid preserving natural aspect ratios */}
        {filteredProjects.length === 0 ? (
          <div className="py-20 text-center border border-black/10 bg-[#EAE6DD]/50">
            <p
              className="text-2xl text-[#3F3B36]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              No published projects in this category yet.
            </p>
          </div>
        ) : (
          <div className="columns-1 md:columns-2 gap-10 lg:gap-14 space-y-12 sm:space-y-14">
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project) => {
                const slideIdx = lightboxSlides.findIndex(
                  (s) => s.projectSlug === project.slug
                );
                return (
                  <motion.article
                    key={project.id}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="break-inside-avoid group"
                  >
                    <div className="relative overflow-hidden bg-[#EAE6DD]">
                      <Link href={`/portfolio/${project.slug}`} className="block">
                        <ArchivalFrame
                          src={project.cover_image_url}
                          alt={project.title}
                          label={project.category_name || "Archive"}
                          sublabel="Upload @teeshow_clickss Photos in /admin"
                          aspectClass="aspect-[4/5]"
                          imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                        />
                      </Link>
                      {slideIdx >= 0 && (
                        <button
                          type="button"
                          onClick={() => setLightboxIdx(slideIdx)}
                          aria-label={`Open ${project.title} in lightbox`}
                          className="absolute bottom-3.5 right-3.5 bg-[#0C0B0A]/80 text-white p-2.5 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                        >
                          <Maximize2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="mt-4 pt-4 border-t border-black/10 flex items-baseline justify-between gap-4">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#6B655C]">
                          {project.category_name || "Editorial"}
                          {project.shoot_date ? ` · ${project.shoot_date}` : ""}
                          {project.images && project.images.length > 0
                            ? ` · ${project.images.length} ${
                                project.images.length === 1 ? "Plate" : "Plates"
                              }`
                            : ""}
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
                        className="shrink-0 font-mono text-[11px] uppercase tracking-[0.18em] text-[#6B655C] hover:text-[#121110] inline-flex items-center gap-1 py-1"
                      >
                        Series <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      <Lightbox
        slides={lightboxSlides}
        index={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </div>
  );
}
