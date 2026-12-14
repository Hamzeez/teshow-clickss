import React, { Suspense } from "react";
import type { Metadata } from "next";
import { listCategories, listProjects } from "@/lib/db";
import { PortfolioClient } from "@/components/PortfolioClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Portfolio",
  description:
    "Explore editorial fashion, portrait, lifestyle, brand and event photography series by Teshow-Clickss.",
  alternates: { canonical: "/portfolio" },
};

export default async function PortfolioPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const categories = listCategories(true);
  const projects = listProjects({ onlyPublished: true, includeImages: true });

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F6F4EF]" />}>
      <PortfolioClient
        categories={categories}
        projects={projects}
        initialCategory={params.category || "all"}
      />
    </Suspense>
  );
}
