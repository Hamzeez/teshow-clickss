import React from "react";
import type { Metadata } from "next";
import { getSiteSettings, listServices } from "@/lib/db";
import { ContactClient } from "@/components/ContactClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & Booking",
  description:
    "Enquire about fashion, portrait, lifestyle, brand or event photography sessions with Teshow-Clickss via WhatsApp.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const settings = getSiteSettings();
  const services = listServices(true);
  return <ContactClient settings={settings} services={services} />;
}
