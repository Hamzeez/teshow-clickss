"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { X, ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";

export interface LightboxSlide {
  url: string;
  alt: string;
  caption?: string;
  projectTitle?: string;
  projectSlug?: string;
}

interface LightboxProps {
  slides: LightboxSlide[];
  index: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export function Lightbox({
  slides,
  index,
  onClose,
  onChangeIndex,
}: LightboxProps) {
  useEffect(() => {
    if (index === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onChangeIndex((index + 1) % slides.length);
      if (e.key === "ArrowLeft")
        onChangeIndex((index - 1 + slides.length) % slides.length);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [index, slides.length, onClose, onChangeIndex]);

  if (index === null || !slides[index]) return null;
  const current = slides[index];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0C0B0A]/96 backdrop-blur-md text-[#F4F1EA] flex flex-col justify-between p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="Photograph Lightbox"
      onClick={onClose}
    >
      <div
        className="flex items-center justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#A69F95]">
          Plate {String(index + 1).padStart(2, "0")} /{" "}
          {String(slides.length).padStart(2, "0")}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close lightbox"
          className="p-2 text-[#A69F95] hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      <div
        className="relative flex-1 flex items-center justify-center my-4 min-h-0"
        onClick={(e) => e.stopPropagation()}
      >
        {slides.length > 1 && (
          <button
            type="button"
            onClick={() =>
              onChangeIndex((index - 1 + slides.length) % slides.length)
            }
            aria-label="Previous photograph"
            className="absolute left-0 sm:left-2 z-10 p-3 bg-black/40 hover:bg-black/80 text-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current.url}
          alt={current.alt}
          className="max-h-[78vh] max-w-[90vw] object-contain select-none"
        />

        {slides.length > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((index + 1) % slides.length)}
            aria-label="Next photograph"
            className="absolute right-0 sm:right-2 z-10 p-3 bg-black/40 hover:bg-black/80 text-white transition-colors cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      <div
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-white/10 pt-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          {current.caption && (
            <p className="text-sm text-[#F4F1EA]">{current.caption}</p>
          )}
          {current.projectTitle && (
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A69F95] mt-0.5">
              {current.projectTitle}
            </p>
          )}
        </div>
        {current.projectSlug && (
          <Link
            href={`/portfolio/${current.projectSlug}`}
            onClick={onClose}
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.2em] text-[#F4F1EA] hover:text-[#A66A38]"
          >
            Open Collection <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
