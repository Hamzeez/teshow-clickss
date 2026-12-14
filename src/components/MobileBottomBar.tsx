"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Grid2x2, Briefcase, MessageCircle } from "lucide-react";
import { useBooking } from "./BookingContext";

/**
 * Sticky thumb-friendly mobile navigation & instant WhatsApp booking dock.
 * Hidden on desktop (md+) where the top editorial bar handles navigation.
 */
export function MobileBottomBar() {
  const pathname = usePathname();
  const { openBooking } = useBooking();

  if (pathname.startsWith("/admin")) return null;

  const links = [
    { href: "/", label: "Home", icon: Home },
    { href: "/portfolio", label: "Work", icon: Grid2x2 },
    { href: "/services", label: "Services", icon: Briefcase },
  ];

  return (
    <nav
      aria-label="Mobile Quick Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0C0B0A]/95 backdrop-blur-md border-t border-white/15 px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]"
    >
      <div className="grid grid-cols-4 gap-1.5 items-center max-w-md mx-auto">
        {links.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-2 min-h-[46px] transition-colors ${
                active ? "text-[#F4F1EA]" : "text-[#A69F95]"
              }`}
            >
              <Icon
                className={`w-4 h-4 ${active ? "text-[#A66A38]" : ""}`}
                strokeWidth={1.75}
              />
              <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em]">
                {item.label}
              </span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => openBooking()}
          className="flex flex-col items-center justify-center py-2 min-h-[46px] bg-[#F4F1EA] text-[#0C0B0A] active:bg-[#A66A38] active:text-white transition-colors cursor-pointer"
        >
          <MessageCircle className="w-4 h-4" strokeWidth={2} />
          <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] font-medium">
            Book
          </span>
        </button>
      </div>
    </nav>
  );
}
