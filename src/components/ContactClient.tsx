"use client";

import React, { useState } from "react";
import { ArrowUpRight, MessageCircle, Copy, Check } from "lucide-react";
import type { ServiceItem, SiteSettings } from "@/lib/types";
import { buildWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

export function ContactClient({
  settings,
  services,
}: {
  settings: SiteSettings;
  services: ServiceItem[];
}) {
  const [name, setName] = useState("");
  const [service, setService] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [location, setLocation] = useState("");
  const [details, setDetails] = useState("");
  const [copied, setCopied] = useState(false);
  const [openedNotice, setOpenedNotice] = useState(false);

  const input = { name, service, preferredDate, location, details };
  const preview = buildWhatsAppMessage(input);
  const whatsappUrl = buildWhatsAppUrl(settings.whatsapp_number, input);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event_type: "whatsapp_redirect",
        service_name: service || "Contact Page Enquiry",
      }),
    }).catch(() => {});

    if (whatsappUrl) {
      setOpenedNotice(true);
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(preview);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="pt-32 pb-24 lg:pb-36 bg-[#F6F4EF] min-h-screen">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="max-w-3xl pb-14 border-b border-black/10">
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#A66A38]">
            Capturing Moments, Creating Memories
          </p>
          <h1
            className="mt-3 text-5xl sm:text-6xl lg:text-7xl font-normal tracking-tight leading-[0.98]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Start a <span className="italic">Conversation</span>
          </h1>
          <p className="mt-5 text-base text-[#3F3B36] max-w-xl leading-relaxed">
            Let&apos;s turn your next moment into a lasting memory. All
            photography bookings and enquiries open directly on WhatsApp — fill
            in what you know, every field is optional.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-14">
          <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-7">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-7">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block font-mono text-[11px] uppercase tracking-[0.18em] text-[#6B655C] mb-2"
                >
                  Full Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full bg-transparent border-b border-black/25 py-3 text-sm text-[#121110] focus:border-[#A66A38] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-service"
                  className="block font-mono text-[11px] uppercase tracking-[0.18em] text-[#6B655C] mb-2"
                >
                  Photography Service
                </label>
                <select
                  id="contact-service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full bg-[#EAE6DD] border border-black/15 px-3.5 py-3 text-sm text-[#121110] focus:border-[#A66A38] focus:outline-none"
                >
                  <option value="">Choose a service (optional)</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                  <option value="Custom Creative Commission">
                    Custom Creative Commission
                  </option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-7">
              <div>
                <label
                  htmlFor="contact-date"
                  className="block font-mono text-[11px] uppercase tracking-[0.18em] text-[#6B655C] mb-2"
                >
                  Preferred Date
                </label>
                <input
                  id="contact-date"
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full bg-transparent border-b border-black/25 py-3 text-sm text-[#121110] focus:border-[#A66A38] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-location"
                  className="block font-mono text-[11px] uppercase tracking-[0.18em] text-[#6B655C] mb-2"
                >
                  Preferred Location
                </label>
                <input
                  id="contact-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder={settings.location_text || "Studio or location"}
                  className="w-full bg-transparent border-b border-black/25 py-3 text-sm text-[#121110] focus:border-[#A66A38] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-details"
                className="block font-mono text-[11px] uppercase tracking-[0.18em] text-[#6B655C] mb-2"
              >
                Additional Details
              </label>
              <textarea
                id="contact-details"
                rows={4}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Tell us about your concept, timeline, or references..."
                className="w-full bg-[#EAE6DD]/60 border border-black/15 p-4 text-sm text-[#121110] focus:border-[#A66A38] focus:outline-none resize-none"
              />
            </div>

            {whatsappUrl ? (
              <button
                type="submit"
                id="contact-whatsapp-submit"
                className="inline-flex items-center justify-center gap-3 bg-[#121110] text-[#F6F4EF] hover:bg-[#A66A38] px-8 py-4 text-xs font-mono uppercase tracking-[0.22em] transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                Send Enquiry on WhatsApp
                <ArrowUpRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="border border-black/15 bg-[#EAE6DD] p-5 space-y-3">
                <p className="text-sm text-[#3F3B36]">
                  The studio WhatsApp number is not configured yet (set it in{" "}
                  <span className="font-mono text-xs">/admin &rarr; Settings</span>
                  ). Copy your pre-formatted enquiry below or reach out directly
                  via Instagram DM.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-2 bg-[#121110] text-[#F6F4EF] px-5 py-2.5 text-xs font-mono uppercase tracking-[0.18em] cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy Message
                      </>
                    )}
                  </button>
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 border border-black/25 px-5 py-2.5 text-xs font-mono uppercase tracking-[0.18em] hover:border-black"
                  >
                    Instagram DM <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            )}

            {openedNotice && (
              <p className="text-xs text-[#6B655C] border-l-2 border-[#A66A38] pl-3">
                WhatsApp opened in a new window. An enquiry is not a confirmed
                booking until availability and requirements are confirmed
                directly.
              </p>
            )}
          </form>

          <aside className="lg:col-span-5 space-y-8 lg:border-l lg:border-black/10 lg:pl-12">
            <div>
              <h2 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#A66A38] mb-3">
                Direct Channels
              </h2>
              <div className="space-y-3 text-sm">
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between border-b border-black/10 pb-3 hover:text-[#A66A38]"
                >
                  <span>Instagram &mdash; @teeshow_clickss</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <a
                  href={settings.tiktok_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between border-b border-black/10 pb-3 hover:text-[#A66A38]"
                >
                  <span>TikTok &mdash; @teeshow_clicks</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                {settings.business_email && (
                  <a
                    href={`mailto:${settings.business_email}`}
                    className="flex items-center justify-between border-b border-black/10 pb-3 hover:text-[#A66A38]"
                  >
                    <span>{settings.business_email}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
                {settings.location_text && (
                  <div className="flex items-center justify-between border-b border-black/10 pb-3 text-[#6B655C]">
                    <span>Location</span>
                    <span className="text-[#121110]">
                      {settings.location_text}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#6B655C] mb-3">
                Live WhatsApp Message Preview
              </h3>
              <pre className="whitespace-pre-wrap font-sans text-xs text-[#3F3B36] bg-[#EAE6DD] p-4 border border-black/10 leading-relaxed">
                {preview}
              </pre>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
