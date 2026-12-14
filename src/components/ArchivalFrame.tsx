import React from "react";

interface ArchivalFrameProps {
  src?: string;
  alt: string;
  label?: string;
  sublabel?: string;
  aspectClass?: string;
  theme?: "light" | "dark";
  loading?: "eager" | "lazy";
  className?: string;
  imgClassName?: string;
}

/**
 * Renders an authentic @teeshow_clickss uploaded photograph when available.
 * When no Instagram photograph has been uploaded yet for a slot, renders a
 * refined, art-directed archival contact-sheet frame instead of stock/AI imagery.
 */
export function ArchivalFrame({
  src,
  alt,
  label = "@teeshow_clickss",
  sublabel = "Awaiting Instagram Upload",
  aspectClass = "aspect-[4/5]",
  theme = "light",
  loading = "lazy",
  className = "",
  imgClassName = "",
}: ArchivalFrameProps) {
  const hasRealImage = Boolean(src && src.trim().length > 0);

  if (hasRealImage) {
    return (
      <div className={`relative overflow-hidden ${aspectClass} ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          loading={loading}
          className={`w-full h-full object-cover object-top ${imgClassName}`}
        />
      </div>
    );
  }

  const isDark = theme === "dark";

  return (
    <div
      role="img"
      aria-label={`${alt} — ${sublabel}`}
      className={`relative overflow-hidden select-none flex flex-col justify-between p-5 sm:p-7 ${aspectClass} ${
        isDark
          ? "bg-[#151412] text-[#F4F1EA] border border-white/10"
          : "bg-[#E6E1D7] text-[#121110] border border-black/10"
      } ${className}`}
    >
      {/* Subtle darkroom corner crop marks */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-3.5 left-3.5 w-3.5 h-3.5 border-t border-l ${
          isDark ? "border-white/25" : "border-black/25"
        }`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-3.5 right-3.5 w-3.5 h-3.5 border-t border-r ${
          isDark ? "border-white/25" : "border-black/25"
        }`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-3.5 left-3.5 w-3.5 h-3.5 border-b border-l ${
          isDark ? "border-white/25" : "border-black/25"
        }`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-3.5 right-3.5 w-3.5 h-3.5 border-b border-r ${
          isDark ? "border-white/25" : "border-black/25"
        }`}
      />

      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] opacity-60">
        <span>{label}</span>
        <span>35MM</span>
      </div>

      <div className="my-auto py-6 text-center space-y-2">
        <p
          className="text-2xl sm:text-3xl italic tracking-tight opacity-85"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {alt}
        </p>
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#A66A38]">
          {sublabel}
        </p>
      </div>

      <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] opacity-50">
        <span>IG / @teeshow_clickss</span>
        <span>Upload in /admin</span>
      </div>
    </div>
  );
}
