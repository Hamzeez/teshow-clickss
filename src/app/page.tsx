import React from "react";
import {
  getSiteSettings,
  listCategories,
  listProjects,
  listReviews,
  listVideos,
} from "@/lib/db";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const settings = getSiteSettings();
  const categories = listCategories(true);
  const featured = listProjects({ onlyPublished: true, featuredOnly: true });
  const fallbackProjects =
    featured.length > 0
      ? featured
      : listProjects({ onlyPublished: true }).slice(0, 4);
  const btsVideos = listVideos(true, "bts");
  const reviews = listReviews(true);

  return (
    <HomeClient
      settings={settings}
      featuredProjects={fallbackProjects}
      categories={categories}
      btsVideos={btsVideos}
      reviews={reviews}
    />
  );
}
