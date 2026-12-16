"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Images,
  FolderKanban,
  Video,
  Briefcase,
  Home,
  Settings,
  LogOut,
  Plus,
  Trash2,
  Upload,
  ExternalLink,
  Check,
  AlertTriangle,
  ArrowUp,
  ArrowDown,
  Star,
  Eye,
  EyeOff,
  MessageSquareQuote,
} from "lucide-react";
import type {
  AdminUser,
  Category,
  ConversionSummary,
  Project,
  ProjectImage,
  ReviewItem,
  ServiceItem,
  SiteSettings,
  VideoItem,
} from "@/lib/types";
import { BrandLogo } from "./BrandLogo";
import { sanitizeWhatsAppNumber } from "@/lib/whatsapp";

type TabId =
  | "overview"
  | "projects"
  | "categories"
  | "videos"
  | "services"
  | "reviews"
  | "homepage"
  | "settings";

interface DashboardStats {
  totalPhotos: number;
  samplePlateCount: number;
  totalProjects: number;
  publishedProjects: number;
  totalCategories: number;
  publishedServices: number;
  activeVideos: number;
  conversions: ConversionSummary;
  recentProjects: Array<{
    id: string;
    title: string;
    slug: string;
    is_published: boolean;
    updated_at: string;
  }>;
}

interface AdminDashboardProps {
  admin: AdminUser;
  initialStats: DashboardStats;
  initialSettings: SiteSettings;
  initialCategories: Category[];
  initialProjects: Project[];
  initialServices: ServiceItem[];
  initialVideos: VideoItem[];
  initialReviews: ReviewItem[];
  storageMode: string;
}

export function AdminDashboardClient({
  admin,
  initialStats,
  initialSettings,
  initialCategories,
  initialProjects,
  initialServices,
  initialVideos,
  initialReviews,
  storageMode,
}: AdminDashboardProps) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("overview");
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [services, setServices] = useState<ServiceItem[]>(initialServices);
  const [videos, setVideos] = useState<VideoItem[]>(initialVideos);
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [toast, setToast] = useState<{ type: "ok" | "err"; msg: string } | null>(
    null
  );
  const [uploading, setUploading] = useState(false);

  const notify = (msg: string, type: "ok" | "err" = "ok") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  // --- Helper upload functions ---
  async function uploadImages(files: FileList): Promise<
    Array<{ url: string; thumbnailUrl: string; width: number; height: number; originalName: string }>
  > {
    setUploading(true);
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append("files", f));
      const res = await fetch("/api/admin/upload/image", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Image upload failed.");
      return data.uploaded;
    } finally {
      setUploading(false);
    }
  }

  async function uploadVideoFile(file: File): Promise<string> {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload/video", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Video upload failed.");
      return data.uploaded.url;
    } finally {
      setUploading(false);
    }
  }

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  // =========================================================================
  // PROJECT EDITOR STATE
  // =========================================================================
  const emptyProjectForm = () => ({
    id: "",
    title: "",
    category_id: categories[0]?.id || "",
    cover_image_url: "",
    description: "",
    shoot_date: new Date().getFullYear().toString(),
    location: settings.location_text || "Lagos",
    client_credit: "",
    seo_title: "",
    seo_description: "",
    is_featured: false,
    is_published: true,
    images: [] as Array<{
      id?: string;
      url: string;
      thumbnail_url: string;
      alt_text: string;
      caption: string;
      width: number;
      height: number;
      is_sample_plate: boolean;
      display_order: number;
    }>,
  });

  const [projForm, setProjForm] = useState(emptyProjectForm());
  const [editingProj, setEditingProj] = useState(false);

  const startEditProject = (p: Project) => {
    setProjForm({
      id: p.id,
      title: p.title,
      category_id: p.category_id || "",
      cover_image_url: p.cover_image_url,
      description: p.description,
      shoot_date: p.shoot_date,
      location: p.location,
      client_credit: p.client_credit,
      seo_title: p.seo_title,
      seo_description: p.seo_description,
      is_featured: p.is_featured,
      is_published: p.is_published,
      images: (p.images || []).map((img: ProjectImage, idx: number) => ({
        id: img.id,
        url: img.url,
        thumbnail_url: img.thumbnail_url,
        alt_text: img.alt_text,
        caption: img.caption,
        width: img.width,
        height: img.height,
        is_sample_plate: img.is_sample_plate,
        display_order: idx + 1,
      })),
    });
    setEditingProj(true);
  };

  const handleProjectImagesUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (!e.target.files?.length) return;
    try {
      const uploaded = await uploadImages(e.target.files);
      setProjForm((prev) => {
        const nextImages = [
          ...prev.images,
          ...uploaded.map((u, idx) => ({
            url: u.url,
            thumbnail_url: u.thumbnailUrl,
            alt_text: prev.title || u.originalName.replace(/\.[^.]+$/, ""),
            caption: "",
            width: u.width,
            height: u.height,
            is_sample_plate: false,
            display_order: prev.images.length + idx + 1,
          })),
        ];
        return {
          ...prev,
          cover_image_url: prev.cover_image_url || nextImages[0]?.url || "",
          images: nextImages,
        };
      });
      notify(`Uploaded ${uploaded.length} optimized image(s).`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Upload failed", "err");
    } finally {
      e.target.value = "";
    }
  };

  const moveProjectImage = (index: number, dir: -1 | 1) => {
    setProjForm((prev) => {
      const next = [...prev.images];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, images: next };
    });
  };

  const saveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const isUpdate = Boolean(projForm.id);
    const res = await fetch("/api/admin/projects", {
      method: isUpdate ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...projForm,
        category_id: projForm.category_id || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Could not save project.", "err");
      return;
    }
    setProjects(data.projects);
    setEditingProj(false);
    setProjForm(emptyProjectForm());
    notify(isUpdate ? "Project updated and published." : "Project created.");
  };

  const deleteProject = async (id: string) => {
    if (!confirm("Delete this project and its photographs permanently?")) return;
    const res = await fetch(`/api/admin/projects?id=${id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (res.ok) {
      setProjects(data.projects);
      notify("Project deleted.");
    }
  };

  // =========================================================================
  // CATEGORY EDITOR STATE
  // =========================================================================
  const [catForm, setCatForm] = useState({
    id: "",
    name: "",
    description: "",
    cover_image_url: "",
    display_order: 0,
    is_published: true,
  });

  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const isUpdate = Boolean(catForm.id);
    const res = await fetch("/api/admin/categories", {
      method: isUpdate ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(catForm),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Could not save category.", "err");
      return;
    }
    setCategories(data.categories);
    setCatForm({
      id: "",
      name: "",
      description: "",
      cover_image_url: "",
      display_order: 0,
      is_published: true,
    });
    notify(isUpdate ? "Category updated." : "Category created.");
  };

  const deleteCategory = async (id: string) => {
    let res = await fetch(`/api/admin/categories?id=${id}`, {
      method: "DELETE",
    });
    if (res.status === 409) {
      const data = await res.json();
      if (!confirm(data.error)) return;
      res = await fetch(`/api/admin/categories?id=${id}&force=true`, {
        method: "DELETE",
      });
    }
    const data = await res.json();
    if (res.ok) {
      setCategories(data.categories);
      notify("Category deleted.");
    }
  };

  // =========================================================================
  // VIDEO EDITOR STATE
  // =========================================================================
  const [vidForm, setVidForm] = useState({
    title: "",
    description: "",
    video_url: "",
    poster_url: "",
    project_id: "",
    placement: "hero" as "hero" | "bts" | "project",
    set_as_homepage_hero: true,
  });

  const saveVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/videos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...vidForm,
        project_id: vidForm.project_id || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Failed to save video.", "err");
      return;
    }
    setVideos(data.videos);
    if (vidForm.set_as_homepage_hero || vidForm.placement === "hero") {
      setSettings((s) => ({
        ...s,
        hero_video_url: vidForm.video_url,
        ...(vidForm.poster_url ? { hero_poster_url: vidForm.poster_url } : {}),
      }));
    }
    setVidForm({
      title: "",
      description: "",
      video_url: "",
      poster_url: "",
      project_id: "",
      placement: "bts",
      set_as_homepage_hero: false,
    });
    notify("Video saved.");
  };

  const setHeroVideo = async (v: VideoItem) => {
    const res = await fetch("/api/admin/videos", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: v.id, set_as_homepage_hero: true }),
    });
    if (res.ok) {
      setSettings((s) => ({
        ...s,
        hero_video_url: v.video_url,
        ...(v.poster_url ? { hero_poster_url: v.poster_url } : {}),
      }));
      notify(`"${v.title}" is now the Homepage Hero background video.`);
    }
  };

  const toggleVideoActive = async (v: VideoItem) => {
    const res = await fetch("/api/admin/videos", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: v.id, is_active: !v.is_active }),
    });
    const data = await res.json();
    if (res.ok) setVideos(data.videos);
  };

  const deleteVideo = async (id: string) => {
    if (!confirm("Delete this video entry?")) return;
    const res = await fetch(`/api/admin/videos?id=${id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok) {
      setVideos(data.videos);
      notify("Video removed.");
    }
  };

  // =========================================================================
  // SERVICE EDITOR STATE
  // =========================================================================
  const [svcForm, setSvcForm] = useState({
    id: "",
    name: "",
    description: "",
    expect_text: "",
    deliverables: "",
    price_label: "Contact us for a personalised quote.",
    image_url: "",
    whatsapp_template: "",
    display_order: 0,
    is_published: true,
  });

  const saveService = async (e: React.FormEvent) => {
    e.preventDefault();
    const isUpdate = Boolean(svcForm.id);
    const res = await fetch("/api/admin/services", {
      method: isUpdate ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(svcForm),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Could not save service.", "err");
      return;
    }
    setServices(data.services);
    setSvcForm({
      id: "",
      name: "",
      description: "",
      expect_text: "",
      deliverables: "",
      price_label: "Contact us for a personalised quote.",
      image_url: "",
      whatsapp_template: "",
      display_order: 0,
      is_published: true,
    });
    notify(isUpdate ? "Service updated." : "Service added.");
  };

  const deleteService = async (id: string) => {
    if (!confirm("Delete this photography service?")) return;
    const res = await fetch(`/api/admin/services?id=${id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (res.ok) {
      setServices(data.services);
      notify("Service deleted.");
    }
  };

  // =========================================================================
  // CLIENT REVIEWS EDITOR STATE (Branded Screenshot Frames)
  // =========================================================================
  const [revForm, setRevForm] = useState({
    id: "",
    label: "",
    image_url: "",
    alt_text: "",
    display_order: 0,
    is_published: true,
  });

  const saveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revForm.image_url.trim()) {
      notify("Please upload a review screenshot first.", "err");
      return;
    }
    const isUpdate = Boolean(revForm.id);
    const res = await fetch("/api/admin/reviews", {
      method: isUpdate ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(revForm),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Could not save client review.", "err");
      return;
    }
    setReviews(data.reviews);
    setRevForm({
      id: "",
      label: "",
      image_url: "",
      alt_text: "",
      display_order: 0,
      is_published: true,
    });
    notify(
      isUpdate
        ? "Client review updated."
        : "Client review added in Teeshow Clicks branded frame."
    );
  };

  const toggleReviewPublished = async (r: ReviewItem) => {
    const res = await fetch("/api/admin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: r.id, is_published: !r.is_published }),
    });
    const data = await res.json();
    if (res.ok) {
      setReviews(data.reviews);
      notify(r.is_published ? "Review hidden from homepage." : "Review published.");
    }
  };

  const deleteReview = async (id: string) => {
    if (!confirm("Delete this client review screenshot?")) return;
    const res = await fetch(`/api/admin/reviews?id=${id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (res.ok) {
      setReviews(data.reviews);
      notify("Client review deleted.");
    }
  };

  // =========================================================================
  // SETTINGS & PASSWORD SAVE
  // =========================================================================
  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Failed to save settings.", "err");
      return;
    }
    setSettings(data.settings);
    notify("Website settings saved and published.");
  };

  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });
  const updatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pwForm),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Password update failed.", "err");
      return;
    }
    setPwForm({ currentPassword: "", newPassword: "" });
    notify("Admin password updated securely.");
  };

  const navItems: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "projects", label: "Portfolio & Import", icon: <Images className="w-4 h-4" /> },
    { id: "categories", label: "Categories", icon: <FolderKanban className="w-4 h-4" /> },
    { id: "videos", label: "Videos & Hero Reel", icon: <Video className="w-4 h-4" /> },
    { id: "services", label: "Services", icon: <Briefcase className="w-4 h-4" /> },
    { id: "reviews", label: "Client Reviews", icon: <MessageSquareQuote className="w-4 h-4" /> },
    { id: "homepage", label: "Homepage & About", icon: <Home className="w-4 h-4" /> },
    { id: "settings", label: "Settings & WhatsApp", icon: <Settings className="w-4 h-4" /> },
  ];

  const cleanWhatsApp = sanitizeWhatsAppNumber(settings.whatsapp_number);

  return (
    <div className="min-h-screen bg-[#0C0B0A] text-[#F4F1EA] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-68 shrink-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#121110] p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-5 border-b border-white/10">
            <BrandLogo logoUrl={settings.logo_url} variant="light" size="sm" />
            <div className="flex items-center gap-3">
              <Link
                href="/"
                target="_blank"
                className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#A69F95] hover:text-white inline-flex items-center gap-1"
              >
                Site <ExternalLink className="w-3 h-3" />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                className="lg:hidden p-1.5 border border-white/15 text-[#A69F95] hover:text-white cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <nav className="mt-5 flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-3 px-3.5 py-2.5 text-xs font-mono uppercase tracking-[0.14em] whitespace-nowrap transition-colors cursor-pointer ${
                  tab === item.id
                    ? "bg-[#F4F1EA] text-[#0C0B0A]"
                    : "text-[#A69F95] hover:text-white hover:bg-white/5"
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="hidden lg:block pt-6 border-t border-white/10 space-y-3">
          <div className="text-xs text-[#A69F95]">
            <p className="text-white font-medium">{admin.name}</p>
            <p className="truncate">{admin.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 border border-white/15 hover:border-white/40 py-2 text-xs font-mono uppercase tracking-[0.16em] text-[#A69F95] hover:text-white cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 p-5 sm:p-10 lg:p-12 overflow-y-auto">
        {toast && (
          <div
            role="status"
            className={`fixed bottom-6 right-6 z-50 px-5 py-3.5 text-xs font-mono uppercase tracking-[0.14em] border shadow-xl flex items-center gap-2 ${
              toast.type === "ok"
                ? "bg-[#151412] border-[#A66A38] text-[#F4F1EA]"
                : "bg-red-950 border-red-500 text-red-100"
            }`}
          >
            <Check className="w-4 h-4 text-[#A66A38]" />
            {toast.msg}
          </div>
        )}

        {/* ================= OVERVIEW TAB ================= */}
        {tab === "overview" && (
          <div className="space-y-8 max-w-5xl">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#A66A38]">
                  Studio Control Room
                </p>
                <h1
                  className="mt-2 text-4xl font-normal"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Content &amp; Portfolio Status
                </h1>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#A69F95] border border-white/15 px-3 py-1.5">
                Storage: {storageMode}
              </span>
            </div>

            {/* Actionable Setup Alerts */}
            <div className="space-y-3">
              {initialStats.totalPhotos === 0 && (
                <div className="border border-[#A66A38]/50 bg-[#A66A38]/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-[#E5C9A8] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-[#F4F1EA]">
                        Import Your Original @teeshow_clickss Instagram Photographs
                      </p>
                      <p className="text-xs text-[#D6D0C6] mt-1">
                        Zero stock or non-Instagram images are shown on the live website. Upload your original @teeshow_clickss photos and reels directly from your phone or computer — they are auto-optimized to WebP and published instantly.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab("projects")}
                    className="shrink-0 bg-[#F4F1EA] text-[#0C0B0A] px-4 py-2.5 text-[11px] font-mono uppercase tracking-[0.16em] cursor-pointer"
                  >
                    Upload Instagram Photos
                  </button>
                </div>
              )}

              {!cleanWhatsApp && (
                <div className="border border-white/20 bg-[#151412] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-[#F4F1EA]">
                      WhatsApp Booking Number Not Yet Configured
                    </p>
                    <p className="text-xs text-[#A69F95] mt-1">
                      Add your international WhatsApp number (e.g. 2348012345678) so every &ldquo;Book a Session&rdquo; button opens WhatsApp directly.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab("settings")}
                    className="shrink-0 border border-white/30 hover:border-white px-4 py-2 text-[11px] font-mono uppercase tracking-[0.16em] cursor-pointer"
                  >
                    Configure WhatsApp
                  </button>
                </div>
              )}
            </div>

            {/* Real Metrics Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Published Photos", value: initialStats.totalPhotos },
                {
                  label: "Projects",
                  value: `${initialStats.publishedProjects} / ${initialStats.totalProjects}`,
                },
                { label: "Categories", value: categories.length },
                { label: "Published Services", value: initialStats.publishedServices },
              ].map((m) => (
                <div
                  key={m.label}
                  className="bg-[#151412] border border-white/10 p-5"
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A69F95]">
                    {m.label}
                  </p>
                  <p
                    className="mt-2 text-3xl text-white"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {m.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Real Tracked Conversion Events */}
            <div className="bg-[#151412] border border-white/10 p-6">
              <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[#A66A38]">
                Recorded Engagement Events (Live Database)
              </h2>
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-[#A69F95] text-xs">Booking CTA Clicks</p>
                  <p className="text-xl mt-1 font-mono">
                    {initialStats.conversions.booking_cta_click}
                  </p>
                </div>
                <div>
                  <p className="text-[#A69F95] text-xs">Service Enquiries</p>
                  <p className="text-xl mt-1 font-mono">
                    {initialStats.conversions.service_enquiry_click}
                  </p>
                </div>
                <div>
                  <p className="text-[#A69F95] text-xs">WhatsApp Redirects</p>
                  <p className="text-xl mt-1 font-mono">
                    {initialStats.conversions.whatsapp_redirect}
                  </p>
                </div>
                <div>
                  <p className="text-[#A69F95] text-xs">Project Views</p>
                  <p className="text-xl mt-1 font-mono">
                    {initialStats.conversions.project_view}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= PORTFOLIO & PROJECTS TAB ================= */}
        {tab === "projects" && (
          <div className="space-y-8 max-w-5xl">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#A66A38]">
                  Portfolio &amp; Original Asset Import
                </p>
                <h1
                  className="mt-1 text-4xl font-normal"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Projects &amp; Photographs
                </h1>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProjForm(emptyProjectForm());
                  setEditingProj(true);
                }}
                className="inline-flex items-center gap-2 bg-[#F4F1EA] text-[#0C0B0A] hover:bg-[#A66A38] hover:text-white px-5 py-2.5 text-xs font-mono uppercase tracking-[0.18em] cursor-pointer"
              >
                <Plus className="w-4 h-4" /> New Project
              </button>
            </div>

            {editingProj && (
              <form
                onSubmit={saveProject}
                className="bg-[#151412] border border-white/15 p-6 sm:p-8 space-y-6"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[#A66A38]">
                    {projForm.id ? "Edit Portfolio Project" : "Create New Portfolio Project"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditingProj(false)}
                    className="text-xs font-mono uppercase text-[#A69F95] hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A69F95] mb-1.5">
                      Project Title *
                    </label>
                    <input
                      required
                      value={projForm.title}
                      onChange={(e) =>
                        setProjForm({ ...projForm, title: e.target.value })
                      }
                      className="w-full bg-[#0C0B0A] border border-white/15 px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A69F95] mb-1.5">
                      Category
                    </label>
                    <select
                      value={projForm.category_id}
                      onChange={(e) =>
                        setProjForm({ ...projForm, category_id: e.target.value })
                      }
                      className="w-full bg-[#0C0B0A] border border-white/15 px-3 py-2.5 text-sm"
                    >
                      <option value="">Uncategorised</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A69F95] mb-1.5">
                      Date / Year
                    </label>
                    <input
                      value={projForm.shoot_date}
                      onChange={(e) =>
                        setProjForm({ ...projForm, shoot_date: e.target.value })
                      }
                      className="w-full bg-[#0C0B0A] border border-white/15 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A69F95] mb-1.5">
                      Location
                    </label>
                    <input
                      value={projForm.location}
                      onChange={(e) =>
                        setProjForm({ ...projForm, location: e.target.value })
                      }
                      className="w-full bg-[#0C0B0A] border border-white/15 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A69F95] mb-1.5">
                      Client / Credit (Optional)
                    </label>
                    <input
                      value={projForm.client_credit}
                      onChange={(e) =>
                        setProjForm({
                          ...projForm,
                          client_credit: e.target.value,
                        })
                      }
                      className="w-full bg-[#0C0B0A] border border-white/15 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A69F95] mb-1.5">
                    Editorial Description
                  </label>
                  <textarea
                    rows={3}
                    value={projForm.description}
                    onChange={(e) =>
                      setProjForm({ ...projForm, description: e.target.value })
                    }
                    className="w-full bg-[#0C0B0A] border border-white/15 p-3 text-sm"
                  />
                </div>

                {/* Multi-Image Upload Area */}
                <div className="border border-dashed border-white/25 bg-[#0C0B0A] p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium">
                        Upload Original Photographs (JPG, PNG, WebP — Auto-optimized)
                      </p>
                      <p className="text-xs text-[#A69F95]">
                        Select multiple files at once. Aspect ratios are preserved automatically.
                      </p>
                    </div>
                    <label className="inline-flex items-center gap-2 bg-[#F4F1EA] text-[#0C0B0A] px-4 py-2 text-xs font-mono uppercase tracking-[0.16em] cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      {uploading ? "Optimizing..." : "Upload Photos"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        onChange={handleProjectImagesUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {projForm.images.length > 0 && (
                    <div className="space-y-3 pt-2">
                      {projForm.images.map((img, idx) => (
                        <div
                          key={`${img.url}-${idx}`}
                          className="flex flex-col sm:flex-row items-start sm:items-center gap-4 border border-white/10 bg-[#151412] p-3"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={img.thumbnail_url || img.url}
                            alt={img.alt_text}
                            className="w-20 h-20 object-cover bg-black shrink-0"
                          />
                          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
                            <input
                              placeholder="Caption (optional)"
                              value={img.caption}
                              onChange={(e) => {
                                const next = [...projForm.images];
                                next[idx] = { ...next[idx], caption: e.target.value };
                                setProjForm({ ...projForm, images: next });
                              }}
                              className="bg-[#0C0B0A] border border-white/15 px-2.5 py-1.5 text-xs"
                            />
                            <input
                              placeholder="SEO Alt text"
                              value={img.alt_text}
                              onChange={(e) => {
                                const next = [...projForm.images];
                                next[idx] = { ...next[idx], alt_text: e.target.value };
                                setProjForm({ ...projForm, images: next });
                              }}
                              className="bg-[#0C0B0A] border border-white/15 px-2.5 py-1.5 text-xs"
                            />
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              title="Set as cover image"
                              onClick={() =>
                                setProjForm({ ...projForm, cover_image_url: img.url })
                              }
                              className={`p-1.5 border text-xs cursor-pointer ${
                                projForm.cover_image_url === img.url
                                  ? "border-[#A66A38] text-[#A66A38]"
                                  : "border-white/15 text-[#A69F95]"
                              }`}
                            >
                              <Star className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveProjectImage(idx, -1)}
                              className="p-1.5 border border-white/15 text-[#A69F95] hover:text-white cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveProjectImage(idx, 1)}
                              className="p-1.5 border border-white/15 text-[#A69F95] hover:text-white cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setProjForm({
                                  ...projForm,
                                  images: projForm.images.filter((_, i) => i !== idx),
                                })
                              }
                              className="p-1.5 border border-red-500/30 text-red-400 hover:text-red-200 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-6">
                  <label className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={projForm.is_published}
                      onChange={(e) =>
                        setProjForm({ ...projForm, is_published: e.target.checked })
                      }
                    />
                    Published on Public Website
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={projForm.is_featured}
                      onChange={(e) =>
                        setProjForm({ ...projForm, is_featured: e.target.checked })
                      }
                    />
                    Featured on Homepage
                  </label>
                </div>

                <button
                  type="submit"
                  className="bg-[#F4F1EA] text-[#0C0B0A] hover:bg-[#A66A38] hover:text-white px-7 py-3 text-xs font-mono uppercase tracking-[0.2em] cursor-pointer"
                >
                  Save Project
                </button>
              </form>
            )}

            {/* Existing Projects List */}
            <div className="space-y-3">
              {projects.map((p) => (
                <div
                  key={p.id}
                  className="bg-[#151412] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    {p.cover_image_url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={p.cover_image_url}
                        alt={p.title}
                        className="w-16 h-16 object-cover bg-black shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 bg-[#0C0B0A] border border-white/15 flex items-center justify-center font-mono text-[9px] uppercase tracking-[0.16em] text-[#A66A38] shrink-0">
                        IG
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-medium">{p.title}</h3>
                        {p.is_featured && (
                          <span className="font-mono text-[9px] uppercase tracking-[0.16em] px-2 py-0.5 bg-[#A66A38]/20 text-[#E5C9A8]">
                            Featured
                          </span>
                        )}
                        <span
                          className={`font-mono text-[9px] uppercase tracking-[0.16em] px-2 py-0.5 ${
                            p.is_published
                              ? "bg-emerald-950 text-emerald-300"
                              : "bg-white/10 text-[#A69F95]"
                          }`}
                        >
                          {p.is_published ? "Published" : "Draft"}
                        </span>
                      </div>
                      <p className="text-xs text-[#A69F95] mt-1">
                        {p.category_name || "Uncategorised"} &middot;{" "}
                        {p.images?.length ?? 0} photo(s)
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/portfolio/${p.slug}`}
                      target="_blank"
                      className="border border-white/15 px-3 py-1.5 text-[11px] font-mono uppercase hover:border-white"
                    >
                      Preview
                    </Link>
                    <button
                      type="button"
                      onClick={() => startEditProject(p)}
                      className="bg-white/10 hover:bg-white/20 px-3 py-1.5 text-[11px] font-mono uppercase cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProject(p.id)}
                      className="border border-red-500/30 text-red-400 hover:bg-red-950 px-2.5 py-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= CATEGORIES TAB ================= */}
        {tab === "categories" && (
          <div className="space-y-8 max-w-4xl">
            <div className="border-b border-white/10 pb-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#A66A38]">
                Portfolio Taxonomy
              </p>
              <h1
                className="mt-1 text-4xl font-normal"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Photography Categories
              </h1>
            </div>

            <form
              onSubmit={saveCategory}
              className="bg-[#151412] border border-white/15 p-6 space-y-4"
            >
              <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-[#A66A38]">
                {catForm.id ? "Edit Category" : "Create New Category"}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  placeholder="Category Name (e.g. Fashion, Portraits)"
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  className="bg-[#0C0B0A] border border-white/15 px-3 py-2.5 text-sm"
                />
                <div className="flex gap-2">
                  <input
                    placeholder="Cover Image URL"
                    value={catForm.cover_image_url}
                    onChange={(e) =>
                      setCatForm({ ...catForm, cover_image_url: e.target.value })
                    }
                    className="flex-1 bg-[#0C0B0A] border border-white/15 px-3 py-2.5 text-sm"
                  />
                  <label className="bg-white/10 hover:bg-white/20 px-3 flex items-center text-xs font-mono cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        if (!e.target.files?.length) return;
                        const up = await uploadImages(e.target.files);
                        if (up[0])
                          setCatForm({ ...catForm, cover_image_url: up[0].url });
                      }}
                    />
                  </label>
                </div>
              </div>
              <textarea
                rows={2}
                placeholder="Short editorial description"
                value={catForm.description}
                onChange={(e) =>
                  setCatForm({ ...catForm, description: e.target.value })
                }
                className="w-full bg-[#0C0B0A] border border-white/15 p-3 text-sm"
              />
              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-xs font-mono uppercase">
                  <input
                    type="checkbox"
                    checked={catForm.is_published}
                    onChange={(e) =>
                      setCatForm({ ...catForm, is_published: e.target.checked })
                    }
                  />
                  Published
                </label>
                <div className="flex gap-2">
                  {catForm.id && (
                    <button
                      type="button"
                      onClick={() =>
                        setCatForm({
                          id: "",
                          name: "",
                          description: "",
                          cover_image_url: "",
                          display_order: 0,
                          is_published: true,
                        })
                      }
                      className="border border-white/15 px-4 py-2 text-xs font-mono uppercase cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    className="bg-[#F4F1EA] text-[#0C0B0A] px-5 py-2 text-xs font-mono uppercase tracking-[0.16em] cursor-pointer"
                  >
                    {catForm.id ? "Update Category" : "Add Category"}
                  </button>
                </div>
              </div>
            </form>

            <div className="space-y-3">
              {categories.map((c) => (
                <div
                  key={c.id}
                  className="bg-[#151412] border border-white/10 p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    {c.cover_image_url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={c.cover_image_url}
                        alt={c.name}
                        className="w-14 h-14 object-cover bg-black shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-14 bg-[#0C0B0A] border border-white/15 flex items-center justify-center font-mono text-[9px] uppercase tracking-[0.16em] text-[#A66A38] shrink-0">
                        IG
                      </div>
                    )}
                    <div>
                      <p className="font-medium">{c.name}</p>
                      <p className="text-xs text-[#A69F95]">
                        /{c.slug} &middot; {c.project_count ?? 0} project(s) &middot;{" "}
                        {c.is_published ? "Published" : "Hidden"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setCatForm({
                          id: c.id,
                          name: c.name,
                          description: c.description,
                          cover_image_url: c.cover_image_url,
                          display_order: c.display_order,
                          is_published: c.is_published,
                        })
                      }
                      className="bg-white/10 hover:bg-white/20 px-3 py-1.5 text-[11px] font-mono uppercase cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCategory(c.id)}
                      className="border border-red-500/30 text-red-400 px-2.5 py-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= VIDEOS TAB ================= */}
        {tab === "videos" && (
          <div className="space-y-8 max-w-4xl">
            <div className="border-b border-white/10 pb-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#A66A38]">
                Motion &amp; Reels
              </p>
              <h1
                className="mt-1 text-4xl font-normal"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Videos &amp; Homepage Hero Reel
              </h1>
            </div>

            <form
              onSubmit={saveVideo}
              className="bg-[#151412] border border-white/15 p-6 space-y-4"
            >
              <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-[#A66A38]">
                Upload Video (MP4 / WebM) or Paste URL
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  placeholder="Video Title (e.g. Lagos Editorial BTS Reel)"
                  value={vidForm.title}
                  onChange={(e) => setVidForm({ ...vidForm, title: e.target.value })}
                  className="bg-[#0C0B0A] border border-white/15 px-3 py-2.5 text-sm"
                />
                <select
                  value={vidForm.placement}
                  onChange={(e) =>
                    setVidForm({
                      ...vidForm,
                      placement: e.target.value as "hero" | "bts" | "project",
                    })
                  }
                  className="bg-[#0C0B0A] border border-white/15 px-3 py-2.5 text-sm"
                >
                  <option value="hero">Homepage Background Hero</option>
                  <option value="bts">Behind-the-Scenes Section</option>
                  <option value="project">Attach to Portfolio Project</option>
                </select>
              </div>

              <div className="flex gap-2">
                <input
                  required
                  placeholder="Video URL (upload MP4/WebM or paste direct video URL)"
                  value={vidForm.video_url}
                  onChange={(e) =>
                    setVidForm({ ...vidForm, video_url: e.target.value })
                  }
                  className="flex-1 bg-[#0C0B0A] border border-white/15 px-3 py-2.5 text-sm"
                />
                <label className="bg-[#F4F1EA] text-[#0C0B0A] px-4 flex items-center gap-2 text-xs font-mono uppercase cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {uploading ? "Uploading..." : "Upload MP4"}
                  <input
                    type="file"
                    accept="video/mp4,video/webm"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      try {
                        const url = await uploadVideoFile(f);
                        setVidForm({ ...vidForm, video_url: url });
                        notify("Video uploaded.");
                      } catch (err) {
                        notify(
                          err instanceof Error ? err.message : "Upload failed",
                          "err"
                        );
                      }
                    }}
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex gap-2">
                  <input
                    placeholder="Poster Image URL (fallback frame)"
                    value={vidForm.poster_url}
                    onChange={(e) =>
                      setVidForm({ ...vidForm, poster_url: e.target.value })
                    }
                    className="flex-1 bg-[#0C0B0A] border border-white/15 px-3 py-2 text-sm"
                  />
                  <label className="bg-white/10 px-3 flex items-center cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        if (!e.target.files?.length) return;
                        const up = await uploadImages(e.target.files);
                        if (up[0])
                          setVidForm({ ...vidForm, poster_url: up[0].url });
                      }}
                    />
                  </label>
                </div>

                {vidForm.placement === "project" && (
                  <select
                    value={vidForm.project_id}
                    onChange={(e) =>
                      setVidForm({ ...vidForm, project_id: e.target.value })
                    }
                    className="bg-[#0C0B0A] border border-white/15 px-3 py-2 text-sm"
                  >
                    <option value="">Select Portfolio Project</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-mono uppercase">
                <input
                  type="checkbox"
                  checked={vidForm.set_as_homepage_hero}
                  onChange={(e) =>
                    setVidForm({
                      ...vidForm,
                      set_as_homepage_hero: e.target.checked,
                    })
                  }
                />
                Set immediately as Homepage Hero Background Video
              </label>

              <div>
                <button
                  type="submit"
                  className="bg-[#F4F1EA] text-[#0C0B0A] px-6 py-2.5 text-xs font-mono uppercase tracking-[0.18em] cursor-pointer"
                >
                  Save Video
                </button>
              </div>
            </form>

            <div className="space-y-3">
              {videos.length === 0 ? (
                <p className="text-sm text-[#A69F95] border border-white/10 p-6">
                  No videos uploaded yet. Upload your original Instagram or TikTok MP4 reel above to activate the full-screen Homepage background video.
                </p>
              ) : (
                videos.map((v) => (
                  <div
                    key={v.id}
                    className="bg-[#151412] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-medium">{v.title}</p>
                      <p className="text-xs text-[#A69F95]">
                        Placement: {v.placement.toUpperCase()} &middot;{" "}
                        {settings.hero_video_url === v.video_url
                          ? "Active Homepage Hero"
                          : v.is_active
                          ? "Active"
                          : "Disabled"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setHeroVideo(v)}
                        className="border border-[#A66A38] text-[#E5C9A8] px-3 py-1.5 text-[11px] font-mono uppercase cursor-pointer"
                      >
                        Use as Hero
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleVideoActive(v)}
                        className="border border-white/15 p-1.5 cursor-pointer"
                        title="Toggle active"
                      >
                        {v.is_active ? (
                          <Eye className="w-4 h-4" />
                        ) : (
                          <EyeOff className="w-4 h-4 text-[#A69F95]" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteVideo(v.id)}
                        className="border border-red-500/30 text-red-400 p-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ================= SERVICES TAB ================= */}
        {tab === "services" && (
          <div className="space-y-8 max-w-4xl">
            <div className="border-b border-white/10 pb-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#A66A38]">
                Commercial Offerings
              </p>
              <h1
                className="mt-1 text-4xl font-normal"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Services &amp; WhatsApp Templates
              </h1>
            </div>

            <form
              onSubmit={saveService}
              className="bg-[#151412] border border-white/15 p-6 space-y-4"
            >
              <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-[#A66A38]">
                {svcForm.id ? "Edit Service" : "Add Service"}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  placeholder="Service Name"
                  value={svcForm.name}
                  onChange={(e) => setSvcForm({ ...svcForm, name: e.target.value })}
                  className="bg-[#0C0B0A] border border-white/15 px-3 py-2.5 text-sm"
                />
                <input
                  placeholder="Price Label (default: Contact us for a personalised quote.)"
                  value={svcForm.price_label}
                  onChange={(e) =>
                    setSvcForm({ ...svcForm, price_label: e.target.value })
                  }
                  className="bg-[#0C0B0A] border border-white/15 px-3 py-2.5 text-sm"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Service Description"
                value={svcForm.description}
                onChange={(e) =>
                  setSvcForm({ ...svcForm, description: e.target.value })
                }
                className="w-full bg-[#0C0B0A] border border-white/15 p-3 text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <textarea
                  rows={2}
                  placeholder="What the client can expect"
                  value={svcForm.expect_text}
                  onChange={(e) =>
                    setSvcForm({ ...svcForm, expect_text: e.target.value })
                  }
                  className="bg-[#0C0B0A] border border-white/15 p-3 text-sm"
                />
                <textarea
                  rows={2}
                  placeholder="Deliverables"
                  value={svcForm.deliverables}
                  onChange={(e) =>
                    setSvcForm({ ...svcForm, deliverables: e.target.value })
                  }
                  className="bg-[#0C0B0A] border border-white/15 p-3 text-sm"
                />
              </div>
              <div className="flex gap-2">
                <input
                  placeholder="Representative Image URL"
                  value={svcForm.image_url}
                  onChange={(e) =>
                    setSvcForm({ ...svcForm, image_url: e.target.value })
                  }
                  className="flex-1 bg-[#0C0B0A] border border-white/15 px-3 py-2 text-sm"
                />
                <label className="bg-white/10 px-3 flex items-center cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      if (!e.target.files?.length) return;
                      const up = await uploadImages(e.target.files);
                      if (up[0]) setSvcForm({ ...svcForm, image_url: up[0].url });
                    }}
                  />
                </label>
              </div>
              <input
                placeholder="Custom WhatsApp Enquiry Message Template"
                value={svcForm.whatsapp_template}
                onChange={(e) =>
                  setSvcForm({ ...svcForm, whatsapp_template: e.target.value })
                }
                className="w-full bg-[#0C0B0A] border border-white/15 px-3 py-2 text-sm"
              />
              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-xs font-mono uppercase">
                  <input
                    type="checkbox"
                    checked={svcForm.is_published}
                    onChange={(e) =>
                      setSvcForm({ ...svcForm, is_published: e.target.checked })
                    }
                  />
                  Published
                </label>
                <button
                  type="submit"
                  className="bg-[#F4F1EA] text-[#0C0B0A] px-6 py-2 text-xs font-mono uppercase tracking-[0.16em] cursor-pointer"
                >
                  {svcForm.id ? "Update Service" : "Add Service"}
                </button>
              </div>
            </form>

            <div className="space-y-3">
              {services.map((s) => (
                <div
                  key={s.id}
                  className="bg-[#151412] border border-white/10 p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-medium">{s.name}</p>
                    <p className="text-xs text-[#A69F95]">
                      {s.price_label} &middot; {s.is_published ? "Published" : "Hidden"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setSvcForm({
                          id: s.id,
                          name: s.name,
                          description: s.description,
                          expect_text: s.expect_text,
                          deliverables: s.deliverables,
                          price_label: s.price_label,
                          image_url: s.image_url,
                          whatsapp_template: s.whatsapp_template,
                          display_order: s.display_order,
                          is_published: s.is_published,
                        })
                      }
                      className="bg-white/10 hover:bg-white/20 px-3 py-1.5 text-[11px] font-mono uppercase cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteService(s.id)}
                      className="border border-red-500/30 text-red-400 p-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= CLIENT REVIEWS TAB ================= */}
        {tab === "reviews" && (
          <div className="space-y-8 max-w-5xl">
            <div className="border-b border-white/10 pb-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#A66A38]">
                Verified Client Proof
              </p>
              <h1
                className="mt-1 text-4xl font-normal"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Client Reviews (Branded Frame Template)
              </h1>
              <p className="mt-2 text-xs text-[#A69F95] max-w-2xl">
                Upload any WhatsApp or Instagram DM client review screenshot. Every review is automatically wrapped in the official Teeshow Clicks branded logo frame on the Homepage.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <form
                onSubmit={saveReview}
                className="lg:col-span-7 bg-[#151412] border border-white/15 p-6 space-y-5"
              >
                <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-[#A66A38]">
                  {revForm.id ? "Edit Client Review" : "Add New Client Review"}
                </h2>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A69F95] mb-1.5">
                    Client / Session Label *
                  </label>
                  <input
                    required
                    placeholder="e.g. Ify Divine · Portrait Session"
                    value={revForm.label}
                    onChange={(e) =>
                      setRevForm({ ...revForm, label: e.target.value })
                    }
                    className="w-full bg-[#0C0B0A] border border-white/15 px-3 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A69F95] mb-1.5">
                    WhatsApp / DM Screenshot *
                  </label>
                  <div className="flex gap-2">
                    <input
                      required
                      placeholder="Upload screenshot or paste image URL"
                      value={revForm.image_url}
                      onChange={(e) =>
                        setRevForm({ ...revForm, image_url: e.target.value })
                      }
                      className="flex-1 bg-[#0C0B0A] border border-white/15 px-3 py-2.5 text-sm"
                    />
                    <label className="bg-[#F4F1EA] text-[#0C0B0A] hover:bg-[#A66A38] hover:text-white px-4 flex items-center gap-2 text-xs font-mono uppercase cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      {uploading ? "Uploading..." : "Upload"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={async (e) => {
                          if (!e.target.files?.length) return;
                          try {
                            const up = await uploadImages(e.target.files);
                            if (up[0]) {
                              setRevForm((prev) => ({
                                ...prev,
                                image_url: up[0].url,
                              }));
                              notify("Review screenshot uploaded.");
                            }
                          } catch (err) {
                            notify(
                              err instanceof Error
                                ? err.message
                                : "Upload failed",
                              "err"
                            );
                          } finally {
                            e.target.value = "";
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A69F95] mb-1.5">
                      Alt Text (Optional)
                    </label>
                    <input
                      placeholder="Accessible description"
                      value={revForm.alt_text}
                      onChange={(e) =>
                        setRevForm({ ...revForm, alt_text: e.target.value })
                      }
                      className="w-full bg-[#0C0B0A] border border-white/15 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A69F95] mb-1.5">
                      Display Order
                    </label>
                    <input
                      type="number"
                      value={revForm.display_order}
                      onChange={(e) =>
                        setRevForm({
                          ...revForm,
                          display_order: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full bg-[#0C0B0A] border border-white/15 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <label className="inline-flex items-center gap-2 text-xs font-mono uppercase cursor-pointer">
                    <input
                      type="checkbox"
                      checked={revForm.is_published}
                      onChange={(e) =>
                        setRevForm({
                          ...revForm,
                          is_published: e.target.checked,
                        })
                      }
                    />
                    Published on Homepage
                  </label>

                  <div className="flex gap-2">
                    {revForm.id && (
                      <button
                        type="button"
                        onClick={() =>
                          setRevForm({
                            id: "",
                            label: "",
                            image_url: "",
                            alt_text: "",
                            display_order: 0,
                            is_published: true,
                          })
                        }
                        className="border border-white/15 px-4 py-2 text-xs font-mono uppercase cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="submit"
                      className="bg-[#F4F1EA] text-[#0C0B0A] hover:bg-[#A66A38] hover:text-white px-6 py-2.5 text-xs font-mono uppercase tracking-[0.16em] cursor-pointer transition-colors"
                    >
                      {revForm.id ? "Update Review" : "Add Review"}
                    </button>
                  </div>
                </div>
              </form>

              {/* Live Branded Frame Preview (exact Homepage template) */}
              <div className="lg:col-span-5 space-y-2.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A69F95]">
                  Live Teeshow Clicks Frame Preview
                </p>
                <figure className="bg-[#0C0B0A] text-[#F4F1EA] border border-white/20 flex flex-col justify-between">
                  <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-3 bg-[#141210]">
                    <BrandLogo
                      logoUrl={settings.logo_url}
                      brandName={settings.brand_name}
                      variant="light"
                      size="sm"
                    />
                    <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#E5C9A8]">
                      Verified &middot; Preview
                    </span>
                  </div>
                  <div className="p-4 bg-[#0C0B0A] min-h-[220px] flex items-center justify-center">
                    {revForm.image_url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={revForm.image_url}
                        alt={revForm.label || "Review preview"}
                        className="w-full h-auto max-h-[280px] object-contain border border-white/10"
                      />
                    ) : (
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6B655C] text-center px-4">
                        Upload a WhatsApp or DM screenshot to preview it in the branded frame
                      </p>
                    )}
                  </div>
                  <figcaption className="px-4 py-3 border-t border-white/10 bg-[#141210] flex items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-[#A69F95]">
                    <span className="truncate text-[#F4F1EA]">
                      {revForm.label || "Client · Session Label"}
                    </span>
                    <span className="shrink-0 text-[#A66A38]">
                      @teeshow_clickss
                    </span>
                  </figcaption>
                </figure>
              </div>
            </div>

            {/* Existing Client Reviews Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {reviews.map((r, idx) => (
                <div
                  key={r.id}
                  className="bg-[#151412] border border-white/10 flex flex-col justify-between"
                >
                  <div className="px-3.5 py-2.5 border-b border-white/10 flex items-center justify-between bg-[#100F0E]">
                    <BrandLogo
                      logoUrl={settings.logo_url}
                      brandName={settings.brand_name}
                      variant="light"
                      size="sm"
                    />
                    <span
                      className={`font-mono text-[9px] uppercase tracking-[0.16em] px-2 py-0.5 ${
                        r.is_published
                          ? "bg-emerald-950 text-emerald-300"
                          : "bg-white/10 text-[#A69F95]"
                      }`}
                    >
                      {r.is_published ? `Live · 0${idx + 1}` : "Hidden"}
                    </span>
                  </div>

                  <div className="p-3 bg-[#0C0B0A] flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={r.image_url}
                      alt={r.alt_text || r.label}
                      className="w-full h-44 object-contain border border-white/10"
                    />
                  </div>

                  <div className="p-3.5 border-t border-white/10 flex items-center justify-between gap-2">
                    <p className="text-xs font-medium truncate">{r.label}</p>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setRevForm({
                            id: r.id,
                            label: r.label,
                            image_url: r.image_url,
                            alt_text: r.alt_text,
                            display_order: r.display_order,
                            is_published: r.is_published,
                          })
                        }
                        className="bg-white/10 hover:bg-white/20 px-2.5 py-1 text-[10px] font-mono uppercase cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleReviewPublished(r)}
                        title={r.is_published ? "Hide review" : "Publish review"}
                        className="border border-white/15 p-1 cursor-pointer"
                      >
                        {r.is_published ? (
                          <Eye className="w-3.5 h-3.5" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-[#A69F95]" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteReview(r.id)}
                        title="Delete review"
                        className="border border-red-500/30 text-red-400 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= HOMEPAGE & ABOUT TAB ================= */}
        {tab === "homepage" && (
          <form onSubmit={saveSettings} className="space-y-6 max-w-4xl">
            <div className="border-b border-white/10 pb-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#A66A38]">
                Editorial Copy &amp; Media
              </p>
              <h1
                className="mt-1 text-4xl font-normal"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Homepage &amp; Brand Story
              </h1>
            </div>

            <div className="bg-[#151412] border border-white/10 p-6 space-y-4">
              <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-[#A66A38]">
                Homepage Hero
              </h2>
              <input
                value={settings.hero_headline}
                onChange={(e) =>
                  setSettings({ ...settings, hero_headline: e.target.value })
                }
                placeholder="Hero Headline"
                className="w-full bg-[#0C0B0A] border border-white/15 px-3 py-2.5 text-sm"
              />
              <textarea
                rows={2}
                value={settings.hero_subheadline}
                onChange={(e) =>
                  setSettings({ ...settings, hero_subheadline: e.target.value })
                }
                placeholder="Supporting Statement"
                className="w-full bg-[#0C0B0A] border border-white/15 p-3 text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  value={settings.hero_video_url}
                  onChange={(e) =>
                    setSettings({ ...settings, hero_video_url: e.target.value })
                  }
                  placeholder="Hero Background Video URL (optional)"
                  className="bg-[#0C0B0A] border border-white/15 px-3 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <input
                    value={settings.hero_poster_url}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        hero_poster_url: e.target.value,
                      })
                    }
                    placeholder="Hero Poster Image URL"
                    className="flex-1 bg-[#0C0B0A] border border-white/15 px-3 py-2 text-sm"
                  />
                  <label className="bg-white/10 px-3 flex items-center cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        if (!e.target.files?.length) return;
                        const up = await uploadImages(e.target.files);
                        if (up[0])
                          setSettings({ ...settings, hero_poster_url: up[0].url });
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="bg-[#151412] border border-white/10 p-6 space-y-4">
              <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-[#A66A38]">
                About Section &amp; Story
              </h2>
              <input
                value={settings.about_headline}
                onChange={(e) =>
                  setSettings({ ...settings, about_headline: e.target.value })
                }
                placeholder="About Headline"
                className="w-full bg-[#0C0B0A] border border-white/15 px-3 py-2.5 text-sm"
              />
              <textarea
                rows={4}
                value={settings.about_body}
                onChange={(e) =>
                  setSettings({ ...settings, about_body: e.target.value })
                }
                placeholder="Brand Story"
                className="w-full bg-[#0C0B0A] border border-white/15 p-3 text-sm"
              />
              <textarea
                rows={2}
                value={settings.about_philosophy}
                onChange={(e) =>
                  setSettings({ ...settings, about_philosophy: e.target.value })
                }
                placeholder="Creative Philosophy Quote"
                className="w-full bg-[#0C0B0A] border border-white/15 p-3 text-sm"
              />
              <div className="flex gap-2">
                <input
                  value={settings.about_image_url}
                  onChange={(e) =>
                    setSettings({ ...settings, about_image_url: e.target.value })
                  }
                  placeholder="Photographer / About Image URL"
                  className="flex-1 bg-[#0C0B0A] border border-white/15 px-3 py-2 text-sm"
                />
                <label className="bg-white/10 px-3 flex items-center cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      if (!e.target.files?.length) return;
                      const up = await uploadImages(e.target.files);
                      if (up[0])
                        setSettings({ ...settings, about_image_url: up[0].url });
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="bg-[#151412] border border-white/10 p-6 space-y-4">
              <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-[#A66A38]">
                Closing Booking CTA &amp; Footer
              </h2>
              <input
                value={settings.booking_headline}
                onChange={(e) =>
                  setSettings({ ...settings, booking_headline: e.target.value })
                }
                placeholder="Booking Section Headline"
                className="w-full bg-[#0C0B0A] border border-white/15 px-3 py-2.5 text-sm"
              />
              <textarea
                rows={2}
                value={settings.booking_subheadline}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    booking_subheadline: e.target.value,
                  })
                }
                placeholder="Booking Section Supporting Copy"
                className="w-full bg-[#0C0B0A] border border-white/15 p-3 text-sm"
              />
              <input
                value={settings.footer_tagline}
                onChange={(e) =>
                  setSettings({ ...settings, footer_tagline: e.target.value })
                }
                placeholder="Footer Short Description"
                className="w-full bg-[#0C0B0A] border border-white/15 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              className="bg-[#F4F1EA] text-[#0C0B0A] hover:bg-[#A66A38] hover:text-white px-7 py-3 text-xs font-mono uppercase tracking-[0.2em] cursor-pointer"
            >
              Publish Homepage Changes
            </button>
          </form>
        )}

        {/* ================= SETTINGS & WHATSAPP TAB ================= */}
        {tab === "settings" && (
          <div className="space-y-10 max-w-4xl">
            <div className="border-b border-white/10 pb-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#A66A38]">
                Configuration &amp; Security
              </p>
              <h1
                className="mt-1 text-4xl font-normal"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Website Settings &amp; WhatsApp
              </h1>
            </div>

            <form
              onSubmit={saveSettings}
              className="bg-[#151412] border border-white/10 p-6 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A69F95] mb-1.5">
                    WhatsApp Booking Number (International digits only, e.g. 2348012345678)
                  </label>
                  <input
                    value={settings.whatsapp_number}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        whatsapp_number: e.target.value,
                      })
                    }
                    placeholder="2348012345678"
                    className="w-full bg-[#0C0B0A] border border-white/15 px-3 py-2.5 text-sm font-mono"
                  />
                  {cleanWhatsApp && (
                    <p className="mt-1 text-[11px] text-emerald-400 font-mono">
                      Active link: https://wa.me/{cleanWhatsApp}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A69F95] mb-1.5">
                    Original Brand Logo (Upload PNG/WebP/SVG)
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={settings.logo_url}
                      onChange={(e) =>
                        setSettings({ ...settings, logo_url: e.target.value })
                      }
                      placeholder="Leave empty for built-in @teeshow_clicks mark"
                      className="flex-1 bg-[#0C0B0A] border border-white/15 px-3 py-2.5 text-sm"
                    />
                    <label className="bg-white/10 px-3 flex items-center cursor-pointer">
                      <Upload className="w-4 h-4" />
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={async (e) => {
                          if (!e.target.files?.length) return;
                          const up = await uploadImages(e.target.files);
                          if (up[0])
                            setSettings({ ...settings, logo_url: up[0].url });
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A69F95] mb-1.5">
                    Instagram URL
                  </label>
                  <input
                    value={settings.instagram_url}
                    onChange={(e) =>
                      setSettings({ ...settings, instagram_url: e.target.value })
                    }
                    className="w-full bg-[#0C0B0A] border border-white/15 px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A69F95] mb-1.5">
                    TikTok URL
                  </label>
                  <input
                    value={settings.tiktok_url}
                    onChange={(e) =>
                      setSettings({ ...settings, tiktok_url: e.target.value })
                    }
                    className="w-full bg-[#0C0B0A] border border-white/15 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A69F95] mb-1.5">
                    Business Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={settings.business_email}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        business_email: e.target.value,
                      })
                    }
                    placeholder="studio@teshow-clickss.com"
                    className="w-full bg-[#0C0B0A] border border-white/15 px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A69F95] mb-1.5">
                    Service Location
                  </label>
                  <input
                    value={settings.location_text}
                    onChange={(e) =>
                      setSettings({ ...settings, location_text: e.target.value })
                    }
                    className="w-full bg-[#0C0B0A] border border-white/15 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A69F95] mb-1.5">
                    Default SEO Title
                  </label>
                  <input
                    value={settings.seo_title}
                    onChange={(e) =>
                      setSettings({ ...settings, seo_title: e.target.value })
                    }
                    className="w-full bg-[#0C0B0A] border border-white/15 px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A69F95] mb-1.5">
                    Default Meta Description
                  </label>
                  <input
                    value={settings.seo_description}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        seo_description: e.target.value,
                      })
                    }
                    className="w-full bg-[#0C0B0A] border border-white/15 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="bg-[#F4F1EA] text-[#0C0B0A] hover:bg-[#A66A38] hover:text-white px-7 py-3 text-xs font-mono uppercase tracking-[0.2em] cursor-pointer"
              >
                Save Website Settings
              </button>
            </form>

            {/* Change Admin Password */}
            <form
              onSubmit={updatePassword}
              className="bg-[#151412] border border-white/10 p-6 space-y-4"
            >
              <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-[#A66A38]">
                Update Admin Password
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="password"
                  required
                  placeholder="Current Password"
                  value={pwForm.currentPassword}
                  onChange={(e) =>
                    setPwForm({ ...pwForm, currentPassword: e.target.value })
                  }
                  className="bg-[#0C0B0A] border border-white/15 px-3 py-2.5 text-sm"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="New Password (min 8 chars)"
                  value={pwForm.newPassword}
                  onChange={(e) =>
                    setPwForm({ ...pwForm, newPassword: e.target.value })
                  }
                  className="bg-[#0C0B0A] border border-white/15 px-3 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                className="border border-white/30 hover:border-white px-5 py-2.5 text-xs font-mono uppercase tracking-[0.18em] cursor-pointer"
              >
                Update Password
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
