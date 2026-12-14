"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import type { ServiceItem, SiteSettings } from "@/lib/types";
import { BookingDrawer } from "./BookingDrawer";

interface BookingContextValue {
  openBooking: (preselectedService?: string, customTemplate?: string) => void;
  closeBooking: () => void;
}

const BookingContext = createContext<BookingContextValue>({
  openBooking: () => {},
  closeBooking: () => {},
});

export function useBooking() {
  return useContext(BookingContext);
}

export function BookingProvider({
  settings,
  services,
  children,
}: {
  settings: SiteSettings;
  services: ServiceItem[];
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedService, setSelectedService] = useState("");
  const [customTemplate, setCustomTemplate] = useState("");

  const openBooking = useCallback(
    (preselectedService = "", template = "") => {
      setSelectedService(preselectedService);
      setCustomTemplate(template);
      setIsOpen(true);

      // Track booking CTA / service enquiry click
      fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event_type: preselectedService
            ? "service_enquiry_click"
            : "booking_cta_click",
          service_name: preselectedService,
        }),
      }).catch(() => {});
    },
    []
  );

  const closeBooking = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <BookingContext.Provider value={{ openBooking, closeBooking }}>
      {children}
      <BookingDrawer
        isOpen={isOpen}
        onClose={closeBooking}
        settings={settings}
        services={services}
        initialService={selectedService}
        customTemplate={customTemplate}
      />
    </BookingContext.Provider>
  );
}
