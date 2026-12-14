import React from "react";
import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/db";

export const metadata: Metadata = {
  title: "Terms & Image Rights",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  const settings = getSiteSettings();
  return (
    <div className="pt-32 pb-24 bg-[#F6F4EF] min-h-screen">
      <div className="mx-auto max-w-3xl px-5 sm:px-8 space-y-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#A66A38]">
          Legal
        </p>
        <h1
          className="text-4xl sm:text-5xl font-normal"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Terms &amp; Image Rights
        </h1>
        <div className="space-y-4 text-sm text-[#3F3B36] leading-relaxed">
          <p>
            All photographs, videos, layouts and visual works displayed on this
            website remain the intellectual property of {settings.brand_name}{" "}
            unless otherwise credited. No image or video may be reproduced,
            redistributed or used commercially without written permission.
          </p>
          <p>
            Submitting a WhatsApp booking enquiry through this website initiates
            a direct conversation and does not constitute a confirmed session
            until availability, scope, pricing and terms are mutually agreed.
          </p>
        </div>
      </div>
    </div>
  );
}
