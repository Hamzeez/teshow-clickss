import React from "react";
import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/db";

export const metadata: Metadata = {
  title: "Privacy Policy",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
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
          Privacy Policy
        </h1>
        <div className="space-y-4 text-sm text-[#3F3B36] leading-relaxed">
          <p>
            {settings.brand_name} respects your privacy. This website does not
            sell personal data or require visitor accounts.
          </p>
          <p>
            When you initiate a photography enquiry, the details you enter are
            used solely to compose a pre-filled WhatsApp message directly in
            your WhatsApp client. Anonymous interaction counts (such as booking
            button clicks and portfolio page views) may be recorded internally
            to improve studio service.
          </p>
          <p>
            Client photographs are never published without client permission.
            For privacy or image-removal requests, please contact{" "}
            {settings.business_email || "us via our official Instagram or WhatsApp channels"}.
          </p>
        </div>
      </div>
    </div>
  );
}
