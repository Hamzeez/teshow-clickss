"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Maximize2 } from "lucide-react";
import type { Project, VideoItem } from "@/lib/types";
import { Lightbox, type LightboxSlide } from "./Lightbox";
import { useBooking } from "./BookingContext";
import { ArchivalFrame } from "./ArchivalFrame";

interface ProjectDetailClientProps {
  project: Project;
  relatedProjects: Project[];
  projectVideos: VideoItem[];
}

export function ProjectDetailClient({
  project,
  relatedProjects,
  projectVideos,
}: ProjectDetailClientProps) {
  const { openBooking } = useBooking();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event_type: "project_view",
        project_slug: project.slug,
      }),
    }).catch(() => {});
  }, [project.slug]);

  const images =
    project.images && project.images.length > 0
      ? project.images
      : project.cover_image_url
      ? [
          {
            id: "cover",
            project_id: project.id,
            url: project.cover_image_url,
            thumbnail_url: project.cover_image_url,
            alt_text: project.title,
            caption: "",
            width: 1200,
            height: 1500,
            is_sample_plate: false,
            display_order: 1,
            created_at: project.created_at,
          },
        ]
      : [];

  const slides: LightboxSlide[] = images.map((img) => ({
    url: img.url,
    alt: img.alt_text || project.title,
    caption: img.caption,
    projectTitle: project.title,
  }));

  return (
    <div className="pt-32 pb-24 lg:pb-36 bg-[#F6F4EF] min-h-screen">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <Link
          href="/portfolio"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#6B655C] hover:text-[#121110] transition-colors mb-10"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Portfolio
        </Link>

        {/* Editorial Project Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-14 border-b border-black/10 items-end">
          <div className="lg:col-span-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#A66A38]">
              {project.category_name || "Editorial Series"}
            </p>
            <h1
              className="mt-3 text-4xl sm:text-6xl lg:text-7xl font-normal tracking-tight leading-[0.98]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {project.title}
            </h1>
            {project.description && (
              <p className="mt-6 text-base text-[#3F3B36] max-w-2xl leading-relaxed">
                {project.description}
              </p>
            )}
          </div>

          <div className="lg:col-span-4 space-y-3 font-mono text-xs border-t lg:border-t-0 lg:border-l border-black/10 pt-6 lg:pt-0 lg:pl-8">
            {project.shoot_date && (
              <div className="flex justify-between gap-4">
                <span className="uppercase tracking-[0.18em] text-[#6B655C]">
                  Year / Date
                </span>
                <span className="text-[#121110]">{project.shoot_date}</span>
              </div>
            )}
            {project.location && (
              <div className="flex justify-between gap-4">
                <span className="uppercase tracking-[0.18em] text-[#6B655C]">
                  Location
                </span>
                <span className="text-[#121110]">{project.location}</span>
              </div>
            )}
            {project.client_credit && (
              <div className="flex justify-between gap-4">
                <span className="uppercase tracking-[0.18em] text-[#6B655C]">
                  Credit
                </span>
                <span className="text-[#121110] text-right">
                  {project.client_credit}
                </span>
              </div>
            )}
            <div className="pt-4">
              <button
                type="button"
                onClick={() => openBooking(project.category_name || "")}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#121110] text-[#F6F4EF] hover:bg-[#A66A38] py-3 px-5 text-[11px] font-mono uppercase tracking-[0.2em] transition-colors cursor-pointer"
              >
                Enquire About a Similar Shoot{" "}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Project Videos if attached */}
        {projectVideos.length > 0 && (
          <div className="mt-14 space-y-8">
            {projectVideos.map((v) => (
              <div key={v.id} className="space-y-2">
                <div className="bg-[#0C0B0A] overflow-hidden">
                  <video
                    src={v.video_url}
                    poster={v.poster_url || project.cover_image_url}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full max-h-[75vh] object-contain mx-auto"
                  />
                </div>
                <p className="font-mono text-xs text-[#6B655C] uppercase tracking-[0.18em]">
                  Motion Reel &mdash; {v.title}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Photographs in generous exhibition layout */}
        <div className="mt-12 sm:mt-14 space-y-12 sm:space-y-16 lg:space-y-24">
          {images.length === 0 ? (
            <div className="max-w-3xl mx-auto">
              <ArchivalFrame
                alt={project.title}
                label={project.category_name || "Collection"}
                sublabel="Upload @teeshow_clickss Photographs in /admin -> Portfolio"
                aspectClass="aspect-[4/5] sm:aspect-[4/3]"
              />
            </div>
          ) : (
            images.map((img, idx) => (
              <figure key={img.id} className="group">
                <div className="relative overflow-hidden bg-[#EAE6DD] max-w-5xl mx-auto">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={img.alt_text || `${project.title} — Plate ${idx + 1}`}
                    loading={idx === 0 ? "eager" : "lazy"}
                    onClick={() => setLightboxIdx(idx)}
                    className="w-full h-auto object-contain cursor-zoom-in"
                  />
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    aria-label="Inspect full screen"
                    className="absolute bottom-4 right-4 bg-[#0C0B0A]/80 text-white p-2.5 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                </div>
                <figcaption className="mt-3 max-w-5xl mx-auto flex items-center justify-between text-xs text-[#6B655C]">
                  <span className="font-mono uppercase tracking-[0.2em]">
                    Plate {String(idx + 1).padStart(2, "0")}
                  </span>
                  {img.caption && <span>{img.caption}</span>}
                </figcaption>
              </figure>
            ))
          )}
        </div>

        {/* Continue Exploring Other Collections */}
        {relatedProjects.length > 0 && (
          <div className="mt-20 sm:mt-28 pt-12 sm:pt-14 border-t border-black/10">
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#A66A38]">
              Continue Exploring
            </p>
            <h2
              className="mt-2 text-3xl sm:text-4xl font-normal"
              style={{ fontFamily: "var(--font-display)" }}
            >
              More from the Archive
            </h2>
            <div className="mt-8 sm:mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
              {relatedProjects.map((rp) => (
                <Link
                  key={rp.id}
                  href={`/portfolio/${rp.slug}`}
                  className="group block"
                >
                  <ArchivalFrame
                    src={rp.cover_image_url}
                    alt={rp.title}
                    label={rp.category_name || "Editorial"}
                    sublabel="@teeshow_clickss"
                    aspectClass="aspect-[4/5]"
                    imgClassName="transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                  <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[#6B655C]">
                    {rp.category_name || "Editorial"}
                  </p>
                  <h3
                    className="mt-1 text-2xl group-hover:text-[#A66A38] transition-colors"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {rp.title}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      <Lightbox
        slides={slides}
        index={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </div>
  );
}
