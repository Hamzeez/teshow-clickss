"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import type { ServiceItem } from "@/lib/types";
import { useBooking } from "./BookingContext";
import { ArchivalFrame } from "./ArchivalFrame";

export function ServicesClient({ services }: { services: ServiceItem[] }) {
  const { openBooking } = useBooking();

  return (
    <div className="pt-28 sm:pt-32 pb-24 lg:pb-36 bg-[#F6F4EF] min-h-screen">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="max-w-3xl pb-10 sm:pb-16 border-b border-black/10">
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#A66A38]">
            Capturing Moments, Creating Memories
          </p>
          <h1
            className="mt-2.5 text-4xl sm:text-6xl lg:text-7xl font-normal tracking-tight leading-[0.98]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Photography <span className="italic">Services</span>
          </h1>
          <p className="mt-5 text-sm sm:text-base text-[#3F3B36] max-w-xl leading-relaxed">
            Every session is tailored to turn your milestone, portrait, event or
            brand vision into lasting visual memories. Select a discipline below
            to start a direct WhatsApp conversation for a personalised quote.
          </p>
        </div>

        <div className="divide-y divide-black/10">
          {services.map((service, idx) => (
            <article
              key={service.id}
              className="py-12 sm:py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center"
            >
              <div
                className={`lg:col-span-5 ${
                  idx % 2 === 1 ? "lg:order-2" : ""
                }`}
              >
                <ArchivalFrame
                  src={service.image_url}
                  alt={service.name}
                  label={`0${idx + 1} / Service`}
                  sublabel="Upload @teeshow_clickss Image in /admin"
                  aspectClass="aspect-[4/5]"
                  className="max-h-[540px]"
                />
              </div>

              <div
                className={`lg:col-span-7 space-y-6 ${
                  idx % 2 === 1 ? "lg:order-1" : ""
                }`}
              >
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#A66A38]">
                  0{idx + 1} / Discipline
                </p>
                <h2
                  className="text-4xl sm:text-5xl font-normal tracking-tight"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {service.name}
                </h2>
                <p className="text-base text-[#3F3B36] leading-relaxed max-w-2xl">
                  {service.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-black/10">
                  {service.expect_text && (
                    <div>
                      <h3 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#6B655C] mb-2">
                        What to Expect
                      </h3>
                      <p className="text-sm text-[#3F3B36] leading-relaxed">
                        {service.expect_text}
                      </p>
                    </div>
                  )}
                  {service.deliverables && (
                    <div>
                      <h3 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#6B655C] mb-2">
                        Deliverables
                      </h3>
                      <p className="text-sm text-[#3F3B36] leading-relaxed">
                        {service.deliverables}
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-5 border-t border-black/10">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6B655C]">
                      Investment
                    </p>
                    <p className="text-sm text-[#121110] mt-1">
                      {service.price_label ||
                        "Contact us for a personalised quote."}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      openBooking(service.name, service.whatsapp_template)
                    }
                    className="inline-flex items-center justify-center gap-2.5 bg-[#121110] text-[#F6F4EF] hover:bg-[#A66A38] px-7 py-3.5 text-xs font-mono uppercase tracking-[0.2em] transition-colors cursor-pointer"
                  >
                    Book This Service <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
