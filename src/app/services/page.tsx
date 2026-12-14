import React from "react";
import type { Metadata } from "next";
import { listServices } from "@/lib/db";
import { ServicesClient } from "@/components/ServicesClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Fashion, Portrait, Lifestyle, Brand and Event photography services by Teshow-Clickss. Contact us via WhatsApp for a personalised quote.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  const services = listServices(true);
  return <ServicesClient services={services} />;
}
