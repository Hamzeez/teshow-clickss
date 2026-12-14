import React from "react";

interface BrandLogoProps {
  logoUrl?: string;
  brandName?: string;
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
}

/**
 * Renders the owner's custom uploaded logo from Site Settings when set,
 * or defaults to the exact transparent original @teeshow_clickss brand logo
 * extracted from the official profile asset.
 */
export function BrandLogo({
  logoUrl,
  brandName = "TESHOW-CLICKSS",
  variant = "dark",
  size = "md",
}: BrandLogoProps) {
  const imgHeight =
    size === "sm" ? "h-10 sm:h-11" : size === "lg" ? "h-16" : "h-12 sm:h-14";

  const src =
    logoUrl && logoUrl.trim().length > 0
      ? logoUrl
      : variant === "light"
      ? "/uploads/images/teeshow-logo-light.png"
      : "/uploads/images/teeshow-logo-dark.png";

  return (
    <span className="inline-flex items-center select-none">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={brandName}
        className={`${imgHeight} w-auto object-contain`}
      />
    </span>
  );
}
