import React from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import {
  getDashboardStats,
  getSiteSettings,
  listCategories,
  listProjects,
  listReviews,
  listServices,
  listVideos,
} from "@/lib/db";
import { isSupabaseStorageConfigured } from "@/lib/storage";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Studio Admin",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const stats = getDashboardStats();
  const settings = getSiteSettings();
  const categories = listCategories(false);
  const projects = listProjects({ onlyPublished: false, includeImages: true });
  const services = listServices(false);
  const videos = listVideos(false);
  const reviews = listReviews(false);
  const storageMode = isSupabaseStorageConfigured()
    ? "Supabase Storage"
    : "Cloudflare Edge Assets + CMS";

  return (
    <AdminDashboardClient
      admin={session}
      initialStats={stats}
      initialSettings={settings}
      initialCategories={categories}
      initialProjects={projects}
      initialServices={services}
      initialVideos={videos}
      initialReviews={reviews}
      storageMode={storageMode}
    />
  );
}
