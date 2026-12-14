"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import { useBooking } from "./BookingContext";

export function AboutCtaButton() {
  const { openBooking } = useBooking();
  return (
    <button
      type="button"
      onClick={() => openBooking()}
      className="inline-flex items-center gap-2.5 bg-[#121110] text-[#F6F4EF] hover:bg-[#A66A38] px-7 py-3.5 text-xs font-mono uppercase tracking-[0.2em] transition-colors cursor-pointer"
    >
      Book a Session <ArrowUpRight className="w-4 h-4" />
    </button>
  );
}
