"use client";

import React, { useState, useEffect } from "react";
import { X, ArrowUpRight, Copy, Check, MessageCircle } from "lucide-react";
import type { ServiceItem, SiteSettings } from "@/lib/types";
import { buildWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

interface BookingDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  settings: SiteSettings;
  services: ServiceItem[];
  initialService?: string;
  customTemplate?: string;
}

export function BookingDrawer({
  isOpen,
  onClose,
  settings,
  services,
  initialService = "",
  customTemplate = "",
}: BookingDrawerProps) {
  const [name, setName] = useState("");
  const [service, setService] = useState(initialService);
  const [preferredDate, setPreferredDate] = useState("");
  const [location, setLocation] = useState("");
  const [details, setDetails] = useState("");
  const [copied, setCopied] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setService(initialService);
      setSubmittedNotice(false);
    }
  }, [isOpen, initialService]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const enquiryInput = {
    name,
    service,
    preferredDate,
    location,
    details,
    customTemplate,
  };
  const messagePreview = buildWhatsAppMessage(enquiryInput);
  const whatsappUrl = buildWhatsAppUrl(settings.whatsapp_number, enquiryInput);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event_type: "whatsapp_redirect",
        service_name: service || "General Enquiry",
      }),
    }).catch(() => {});

    if (whatsappUrl) {
      setSubmittedNotice(true);
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messagePreview);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-stretch justify-end bg-black/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-drawer-title"
      onClick={onClose}
    >
      <div
        className="relative w-full sm:max-w-lg max-h-[92svh] sm:max-h-full sm:h-full overflow-y-auto bg-[#0C0B0A] text-[#F4F1EA] rounded-t-2xl sm:rounded-none border-t sm:border-t-0 sm:border-l border-white/15 px-5 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:p-10 flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div
            aria-hidden="true"
            className="sm:hidden mx-auto mb-4 h-1 w-10 rounded-full bg-white/25"
          />
          <div className="flex items-start justify-between border-b border-white/10 pb-5 sm:pb-6">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#A69F95]">
                Direct WhatsApp Enquiry
              </p>
              <h2
                id="booking-drawer-title"
                className="mt-2 text-3xl sm:text-4xl font-normal tracking-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Book a Session
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close booking drawer"
              className="p-2 text-[#A69F95] hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <p className="mt-5 text-sm text-[#A69F95] leading-relaxed">
            Share as much or as little as you have ready. Every field is optional
            — your details compose a direct WhatsApp message with{" "}
            <span className="text-[#F4F1EA]">{settings.brand_name}</span>.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="booking-name"
                className="block font-mono text-[11px] uppercase tracking-[0.18em] text-[#A69F95] mb-2"
              >
                Full Name
              </label>
              <input
                id="booking-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full bg-transparent border-b border-white/20 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-[#A66A38] focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="booking-service"
                className="block font-mono text-[11px] uppercase tracking-[0.18em] text-[#A69F95] mb-2"
              >
                Photography Service
              </label>
              <select
                id="booking-service"
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="w-full bg-[#151412] border border-white/15 px-3 py-2.5 text-sm text-white focus:border-[#A66A38] focus:outline-none"
              >
                <option value="">Select a photography service (optional)</option>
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="booking-date"
                  className="block font-mono text-[11px] uppercase tracking-[0.18em] text-[#A69F95] mb-2"
                >
                  Preferred Date
                </label>
                <input
                  id="booking-date"
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full bg-transparent border-b border-white/20 py-2.5 text-sm text-white focus:border-[#A66A38] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-location"
                  className="block font-mono text-[11px] uppercase tracking-[0.18em] text-[#A69F95] mb-2"
                >
                  Preferred Location
                </label>
                <input
                  id="booking-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder={settings.location_text || "Studio or location"}
                  className="w-full bg-transparent border-b border-white/20 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-[#A66A38] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="booking-details"
                className="block font-mono text-[11px] uppercase tracking-[0.18em] text-[#A69F95] mb-2"
              >
                Additional Details
              </label>
              <textarea
                id="booking-details"
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Share mood, number of looks, timing, or creative references..."
                className="w-full bg-[#151412] border border-white/15 p-3 text-sm text-white placeholder:text-white/30 focus:border-[#A66A38] focus:outline-none resize-none"
              />
            </div>

            {whatsappUrl ? (
              <button
                type="submit"
                id="booking-whatsapp-submit"
                className="w-full flex items-center justify-center gap-2.5 bg-[#F4F1EA] text-[#0C0B0A] hover:bg-[#A66A38] hover:text-white py-3.5 px-6 text-xs font-mono uppercase tracking-[0.2em] transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                Continue to WhatsApp
                <ArrowUpRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="border border-white/15 bg-[#151412] p-4 space-y-3">
                <p className="text-xs text-[#E5C9A8] leading-relaxed">
                  WhatsApp number has not been configured by the studio owner
                  yet (Admin &rarr; Settings). You can copy your enquiry message
                  below and send it directly via Instagram or TikTok DM.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 bg-[#F4F1EA] text-[#0C0B0A] px-3.5 py-2 text-[11px] font-mono uppercase tracking-[0.16em] cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Copied Message
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy Enquiry
                      </>
                    )}
                  </button>
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 border border-white/25 px-3.5 py-2 text-[11px] font-mono uppercase tracking-[0.16em] hover:border-white"
                  >
                    Instagram DM <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            )}

            {submittedNotice && (
              <p className="text-xs text-[#A69F95] border-l-2 border-[#A66A38] pl-3 leading-relaxed">
                Opening WhatsApp in a new tab. Please note: sending an enquiry
                starts a conversation and does not constitute a confirmed
                reservation until availability and terms are agreed directly.
              </p>
            )}
          </form>
        </div>

        <div className="mt-8 pt-5 border-t border-white/10">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A69F95] mb-2">
            Message Preview
          </p>
          <pre className="whitespace-pre-wrap font-sans text-xs text-[#A69F95] bg-[#151412] p-3.5 border border-white/10 leading-relaxed max-h-40 overflow-y-auto">
            {messagePreview}
          </pre>
        </div>
      </div>
    </div>
  );
}
