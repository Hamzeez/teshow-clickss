import crypto from "crypto";
import { hashPassword } from "./auth";
import { SEED_DATA } from "./seed-data";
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
} from "./types";

interface AdminRecord extends AdminUser {
  password_hash: string;
}

interface ConversionEventRecord {
  id: string;
  event_type:
    | "booking_cta_click"
    | "service_enquiry_click"
    | "whatsapp_redirect"
    | "project_view";
  service_name: string;
  project_slug: string;
  metadata_json: string;
  created_at: string;
}

interface StoreState {
  admins: AdminRecord[];
  categories: Category[];
  projects: Project[];
  projectImages: ProjectImage[];
  videos: VideoItem[];
  services: ServiceItem[];
  reviews: ReviewItem[];
  settings: Record<string, string>;
  events: ConversionEventRecord[];
}

const globalForStore = globalThis as unknown as {
  teshowStore?: StoreState;
};

function createInitialStore(): StoreState {
  const email = (process.env.ADMIN_INITIAL_EMAIL || "admin@teshow-clickss.com")
    .trim()
    .toLowerCase();
  const password = process.env.ADMIN_INITIAL_PASSWORD || "TeshowAdmin!2026";

  const settings: Record<string, string> = {};
  for (const row of SEED_DATA.site_settings) {
    settings[row.key] = row.value;
  }

  return {
    admins: [
      {
        id: "admin-owner-1",
        email,
        password_hash: hashPassword(password),
        name: "Teshow-Clickss Owner",
        role: "owner",
        last_login_at: null,
      },
    ],
    categories: SEED_DATA.categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      cover_image_url: c.cover_image_url,
      display_order: c.display_order,
      is_published: Boolean(c.is_published),
      created_at: c.created_at,
      updated_at: c.updated_at,
    })),
    projects: SEED_DATA.projects.map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      category_id: p.category_id,
      cover_image_url: p.cover_image_url,
      description: p.description,
      shoot_date: p.shoot_date,
      location: p.location,
      client_credit: p.client_credit,
      seo_title: p.seo_title,
      seo_description: p.seo_description,
      is_featured: Boolean(p.is_featured),
      is_published: Boolean(p.is_published),
      display_order: p.display_order,
      created_at: p.created_at,
      updated_at: p.updated_at,
    })),
    projectImages: SEED_DATA.project_images.map((img) => ({
      id: img.id,
      project_id: img.project_id,
      url: img.url,
      thumbnail_url: img.thumbnail_url,
      alt_text: img.alt_text,
      caption: img.caption,
      width: img.width,
      height: img.height,
      is_sample_plate: Boolean(img.is_sample_plate),
      display_order: img.display_order,
      created_at: img.created_at,
    })),
    videos: SEED_DATA.videos.map((v) => ({
      id: v.id,
      title: v.title,
      description: v.description,
      video_url: v.video_url,
      poster_url: v.poster_url,
      project_id: v.project_id,
      placement: (v.placement as VideoItem["placement"]) || "bts",
      is_active: Boolean(v.is_active),
      display_order: v.display_order,
      created_at: v.created_at,
    })),
    services: SEED_DATA.services.map((s) => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      description: s.description,
      expect_text: s.expect_text,
      deliverables: s.deliverables,
      price_label: s.price_label,
      image_url: s.image_url,
      whatsapp_template: s.whatsapp_template,
      display_order: s.display_order,
      is_published: Boolean(s.is_published),
      created_at: s.created_at,
      updated_at: s.updated_at,
    })),
    reviews: [
      {
        id: "rev-01",
        label: "Ify Divine · Portrait Session",
        image_url: "/uploads/images/review-01.webp",
        alt_text: "Verified WhatsApp client review from Ify Divine for Teshow-Clickss",
        display_order: 1,
        is_published: true,
        created_at: "2026-12-16T00:00:00.000Z",
      },
      {
        id: "rev-02",
        label: "Bolanle · Studio Portraits",
        image_url: "/uploads/images/review-02.webp",
        alt_text: "Verified WhatsApp client review from Bolanle for Teshow-Clickss",
        display_order: 2,
        is_published: true,
        created_at: "2026-12-16T00:00:00.000Z",
      },
      {
        id: "rev-03",
        label: "Lifestyle Delivery · Lagos",
        image_url: "/uploads/images/review-03.webp",
        alt_text: "Verified WhatsApp client review after lifestyle gallery delivery",
        display_order: 3,
        is_published: true,
        created_at: "2026-12-16T00:00:00.000Z",
      },
      {
        id: "rev-04",
        label: "Session Feedback · Lagos",
        image_url: "/uploads/images/review-04.webp",
        alt_text: "Verified WhatsApp client thank-you note after photography session",
        display_order: 4,
        is_published: true,
        created_at: "2026-12-16T00:00:00.000Z",
      },
      {
        id: "rev-05",
        label: "Client Reaction · Cover Frame",
        image_url: "/uploads/images/review-05.webp",
        alt_text: "Verified WhatsApp client reaction to Teshow-Clickss cover photography",
        display_order: 5,
        is_published: true,
        created_at: "2026-12-16T00:00:00.000Z",
      },
    ],
    settings,
    events: [],
  };
}

function getStore(): StoreState {
  if (!globalForStore.teshowStore) {
    globalForStore.teshowStore = createInitialStore();
  }
  return globalForStore.teshowStore;
}

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 72) || `item-${Date.now()}`
  );
}

// ============================================================================
// SITE SETTINGS
// ============================================================================

export function getSiteSettings(): SiteSettings {
  const map = getStore().settings;
  return {
    brand_name: map.brand_name || "TESHOW-CLICKSS",
    logo_url: map.logo_url || "",
    whatsapp_number: map.whatsapp_number || "",
    instagram_url:
      map.instagram_url || "https://www.instagram.com/teeshow_clickss/",
    tiktok_url: map.tiktok_url || "https://www.tiktok.com/@teeshow_clicks",
    business_email: map.business_email || "",
    location_text: map.location_text || "Lagos, Nigeria",
    hero_headline:
      map.hero_headline || "Every Frame Holds a Quiet Permanence.",
    hero_subheadline: map.hero_subheadline || "",
    hero_video_url: map.hero_video_url || "",
    hero_poster_url: map.hero_poster_url || "",
    about_headline: map.about_headline || "",
    about_body: map.about_body || "",
    about_philosophy: map.about_philosophy || "",
    about_image_url: map.about_image_url || "",
    booking_headline:
      map.booking_headline || "Let's Create Something Worth Remembering.",
    booking_subheadline: map.booking_subheadline || "",
    footer_tagline: map.footer_tagline || "",
    seo_title: map.seo_title || "TESHOW-CLICKSS Photography",
    seo_description: map.seo_description || "",
  };
}

export function updateSiteSettings(patch: Partial<SiteSettings>): SiteSettings {
  const store = getStore();
  for (const [k, v] of Object.entries(patch)) {
    if (typeof v === "string") store.settings[k] = v;
  }
  return getSiteSettings();
}

// ============================================================================
// CATEGORIES
// ============================================================================

export function listCategories(onlyPublished = true): Category[] {
  const store = getStore();
  return store.categories
    .filter((c) => (onlyPublished ? c.is_published : true))
    .sort((a, b) => a.display_order - b.display_order)
    .map((c) => ({
      ...c,
      project_count: store.projects.filter(
        (p) => p.category_id === c.id && (onlyPublished ? p.is_published : true)
      ).length,
    }));
}

export function createCategory(input: {
  name: string;
  description?: string;
  cover_image_url?: string;
  display_order?: number;
  is_published?: boolean;
}) {
  const store = getStore();
  let slug = slugify(input.name);
  if (store.categories.some((c) => c.slug === slug)) {
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }
  const now = new Date().toISOString();
  const item: Category = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    slug,
    description: input.description || "",
    cover_image_url: input.cover_image_url || "",
    display_order: input.display_order ?? store.categories.length + 1,
    is_published: input.is_published ?? true,
    created_at: now,
    updated_at: now,
  };
  store.categories.push(item);
  return item;
}

export function updateCategory(
  id: string,
  patch: Partial<Omit<Category, "id" | "created_at" | "updated_at">>
): Category | null {
  const store = getStore();
  const idx = store.categories.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  const current = store.categories[idx];
  const nextName = patch.name?.trim() ?? current.name;
  const nextSlug =
    patch.name && patch.name.trim() !== current.name
      ? slugify(nextName)
      : current.slug;
  store.categories[idx] = {
    ...current,
    ...patch,
    name: nextName,
    slug: nextSlug,
    updated_at: new Date().toISOString(),
  };
  return store.categories[idx];
}

export function deleteCategoryById(
  id: string,
  force = false
): { ok: boolean; linkedCount?: number } {
  const store = getStore();
  const linked = store.projects.filter((p) => p.category_id === id);
  if (linked.length > 0 && !force) {
    return { ok: false, linkedCount: linked.length };
  }
  for (const p of linked) p.category_id = null;
  store.categories = store.categories.filter((c) => c.id !== id);
  return { ok: true };
}

// ============================================================================
// PROJECTS & IMAGES
// ============================================================================

export function getProjectImages(projectId: string): ProjectImage[] {
  return getStore()
    .projectImages.filter((i) => i.project_id === projectId)
    .sort((a, b) => a.display_order - b.display_order);
}

function hydrateProject(p: Project, includeImages = false): Project {
  const store = getStore();
  const cat = store.categories.find((c) => c.id === p.category_id);
  return {
    ...p,
    category_name: cat?.name,
    category_slug: cat?.slug,
    images: includeImages ? getProjectImages(p.id) : undefined,
  };
}

export function listProjects(options?: {
  onlyPublished?: boolean;
  featuredOnly?: boolean;
  categorySlug?: string;
  includeImages?: boolean;
}): Project[] {
  const onlyPublished = options?.onlyPublished ?? true;
  const store = getStore();

  return store.projects
    .map((p) => hydrateProject(p, options?.includeImages))
    .filter((p) => {
      if (onlyPublished && !p.is_published) return false;
      if (options?.featuredOnly && !p.is_featured) return false;
      if (options?.categorySlug && p.category_slug !== options.categorySlug)
        return false;
      return true;
    })
    .sort((a, b) => a.display_order - b.display_order);
}

export function getProjectBySlug(
  slug: string,
  onlyPublished = true
): Project | null {
  const store = getStore();
  const found = store.projects.find(
    (p) => p.slug === slug && (onlyPublished ? p.is_published : true)
  );
  return found ? hydrateProject(found, true) : null;
}

export function createProject(input: {
  title: string;
  category_id?: string | null;
  cover_image_url?: string;
  description?: string;
  shoot_date?: string;
  location?: string;
  client_credit?: string;
  seo_title?: string;
  seo_description?: string;
  is_featured?: boolean;
  is_published?: boolean;
  display_order?: number;
  images?: Array<{
    url: string;
    thumbnail_url?: string;
    alt_text?: string;
    caption?: string;
    width?: number;
    height?: number;
    is_sample_plate?: boolean;
    display_order?: number;
  }>;
}) {
  const store = getStore();
  const id = crypto.randomUUID();
  let slug = slugify(input.title);
  if (store.projects.some((p) => p.slug === slug)) {
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }
  const now = new Date().toISOString();
  const imgs = input.images || [];
  const project: Project = {
    id,
    title: input.title.trim(),
    slug,
    category_id: input.category_id || null,
    cover_image_url: input.cover_image_url || imgs[0]?.url || "",
    description: input.description || "",
    shoot_date: input.shoot_date || "",
    location: input.location || "",
    client_credit: input.client_credit || "",
    seo_title: input.seo_title || `${input.title.trim()} | TESHOW-CLICKSS`,
    seo_description:
      input.seo_description || (input.description || "").slice(0, 155),
    is_featured: input.is_featured ?? false,
    is_published: input.is_published ?? true,
    display_order: input.display_order ?? store.projects.length + 1,
    created_at: now,
    updated_at: now,
  };
  store.projects.push(project);

  imgs.forEach((img, idx) => {
    store.projectImages.push({
      id: crypto.randomUUID(),
      project_id: id,
      url: img.url,
      thumbnail_url: img.thumbnail_url || img.url,
      alt_text: img.alt_text || project.title,
      caption: img.caption || "",
      width: img.width || 1200,
      height: img.height || 1500,
      is_sample_plate: Boolean(img.is_sample_plate),
      display_order: idx + 1,
      created_at: now,
    });
  });

  return project;
}

export function updateProjectById(
  id: string,
  patch: Partial<Omit<Project, "images">> & {
    images?: Array<{
      id?: string;
      url: string;
      thumbnail_url?: string;
      alt_text?: string;
      caption?: string;
      width?: number;
      height?: number;
      is_sample_plate?: boolean;
      display_order?: number;
    }>;
  }
): Project | null {
  const store = getStore();
  const idx = store.projects.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  const current = store.projects[idx];
  const { images, ...rest } = patch;
  store.projects[idx] = {
    ...current,
    ...rest,
    title: rest.title?.trim() ?? current.title,
    updated_at: new Date().toISOString(),
  };

  if (images) {
    store.projectImages = store.projectImages.filter((i) => i.project_id !== id);
    const now = new Date().toISOString();
    images.forEach((img, i) => {
      store.projectImages.push({
        id: img.id || crypto.randomUUID(),
        project_id: id,
        url: img.url,
        thumbnail_url: img.thumbnail_url || img.url,
        alt_text: img.alt_text || store.projects[idx].title,
        caption: img.caption || "",
        width: img.width || 1200,
        height: img.height || 1500,
        is_sample_plate: Boolean(img.is_sample_plate),
        display_order: i + 1,
        created_at: now,
      });
    });
  }

  return store.projects[idx];
}

export function deleteProjectById(id: string) {
  const store = getStore();
  store.projects = store.projects.filter((p) => p.id !== id);
  store.projectImages = store.projectImages.filter((i) => i.project_id !== id);
}

// ============================================================================
// SERVICES
// ============================================================================

export function listServices(onlyPublished = true): ServiceItem[] {
  return getStore()
    .services.filter((s) => (onlyPublished ? s.is_published : true))
    .sort((a, b) => a.display_order - b.display_order);
}

export function createService(input: {
  name: string;
  description?: string;
  expect_text?: string;
  deliverables?: string;
  price_label?: string;
  image_url?: string;
  whatsapp_template?: string;
  display_order?: number;
  is_published?: boolean;
}) {
  const store = getStore();
  let slug = slugify(input.name);
  if (store.services.some((s) => s.slug === slug)) {
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }
  const now = new Date().toISOString();
  const item: ServiceItem = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    slug,
    description: input.description || "",
    expect_text: input.expect_text || "",
    deliverables: input.deliverables || "",
    price_label: input.price_label || "Contact us for a personalised quote.",
    image_url: input.image_url || "",
    whatsapp_template: input.whatsapp_template || "",
    display_order: input.display_order ?? store.services.length + 1,
    is_published: input.is_published ?? true,
    created_at: now,
    updated_at: now,
  };
  store.services.push(item);
  return item;
}

export function updateServiceById(
  id: string,
  patch: Partial<ServiceItem>
): ServiceItem | null {
  const store = getStore();
  const idx = store.services.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  store.services[idx] = {
    ...store.services[idx],
    ...patch,
    updated_at: new Date().toISOString(),
  };
  return store.services[idx];
}

export function deleteServiceById(id: string) {
  const store = getStore();
  store.services = store.services.filter((s) => s.id !== id);
}

// ============================================================================
// VIDEOS
// ============================================================================

export function listVideos(onlyActive = true, placement?: string): VideoItem[] {
  return getStore()
    .videos.filter((v) => {
      if (onlyActive && !v.is_active) return false;
      if (placement && v.placement !== placement) return false;
      return true;
    })
    .sort((a, b) => a.display_order - b.display_order);
}

export function createVideo(input: {
  title: string;
  description?: string;
  video_url: string;
  poster_url?: string;
  project_id?: string | null;
  placement?: "hero" | "bts" | "project";
  is_active?: boolean;
  display_order?: number;
}) {
  const store = getStore();
  const item: VideoItem = {
    id: crypto.randomUUID(),
    title: input.title.trim(),
    description: input.description || "",
    video_url: input.video_url,
    poster_url: input.poster_url || "",
    project_id: input.project_id || null,
    placement: input.placement || "bts",
    is_active: input.is_active ?? true,
    display_order: input.display_order ?? store.videos.length + 1,
    created_at: new Date().toISOString(),
  };
  store.videos.push(item);
  return item;
}

export function updateVideoById(
  id: string,
  patch: Partial<VideoItem>
): VideoItem | null {
  const store = getStore();
  const idx = store.videos.findIndex((v) => v.id === id);
  if (idx === -1) return null;
  store.videos[idx] = { ...store.videos[idx], ...patch };
  return store.videos[idx];
}

export function deleteVideoById(id: string) {
  const store = getStore();
  store.videos = store.videos.filter((v) => v.id !== id);
}

// ============================================================================
// CLIENT REVIEWS (Branded Screenshot Frames)
// ============================================================================

export function listReviews(onlyPublished = true): ReviewItem[] {
  return getStore()
    .reviews.filter((r) => (onlyPublished ? r.is_published : true))
    .sort((a, b) => a.display_order - b.display_order);
}

export function createReview(input: {
  label: string;
  image_url: string;
  alt_text?: string;
  display_order?: number;
  is_published?: boolean;
}) {
  const store = getStore();
  const item: ReviewItem = {
    id: crypto.randomUUID(),
    label: input.label.trim(),
    image_url: input.image_url,
    alt_text:
      input.alt_text?.trim() ||
      `Verified client review — ${input.label.trim()} for Teshow-Clickss`,
    display_order: input.display_order || store.reviews.length + 1,
    is_published: input.is_published ?? true,
    created_at: new Date().toISOString(),
  };
  store.reviews.push(item);
  return item;
}

export function updateReviewById(
  id: string,
  patch: Partial<Omit<ReviewItem, "id" | "created_at">>
): ReviewItem | null {
  const store = getStore();
  const idx = store.reviews.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  store.reviews[idx] = {
    ...store.reviews[idx],
    ...patch,
    label: patch.label?.trim() ?? store.reviews[idx].label,
  };
  return store.reviews[idx];
}

export function deleteReviewById(id: string) {
  const store = getStore();
  store.reviews = store.reviews.filter((r) => r.id !== id);
}

// ============================================================================
// CONVERSION TRACKING & DASHBOARD STATS
// ============================================================================

export function recordConversionEvent(
  eventType:
    | "booking_cta_click"
    | "service_enquiry_click"
    | "whatsapp_redirect"
    | "project_view",
  serviceName = "",
  projectSlug = "",
  metadata: Record<string, unknown> = {}
) {
  getStore().events.push({
    id: crypto.randomUUID(),
    event_type: eventType,
    service_name: serviceName,
    project_slug: projectSlug,
    metadata_json: JSON.stringify(metadata),
    created_at: new Date().toISOString(),
  });
}

export function getDashboardStats() {
  const store = getStore();
  const publishedProjectIds = new Set(
    store.projects.filter((p) => p.is_published).map((p) => p.id)
  );
  const totalPhotos = store.projectImages.filter((i) =>
    publishedProjectIds.has(i.project_id)
  ).length;
  const samplePlateCount = store.projectImages.filter(
    (i) => i.is_sample_plate
  ).length;

  const conversions: ConversionSummary = {
    booking_cta_click: 0,
    service_enquiry_click: 0,
    whatsapp_redirect: 0,
    project_view: 0,
  };
  for (const e of store.events) {
    conversions[e.event_type] += 1;
  }

  return {
    totalPhotos,
    samplePlateCount,
    totalProjects: store.projects.length,
    publishedProjects: publishedProjectIds.size,
    totalCategories: store.categories.length,
    publishedServices: store.services.filter((s) => s.is_published).length,
    activeVideos: store.videos.filter((v) => v.is_active).length,
    conversions,
    recentProjects: store.projects.slice(0, 5).map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      is_published: p.is_published,
      updated_at: p.updated_at,
    })),
  };
}

// ============================================================================
// ADMIN USERS
// ============================================================================

export function findAdminByEmail(email: string): AdminRecord | null {
  const norm = email.trim().toLowerCase();
  return getStore().admins.find((a) => a.email === norm) || null;
}

export function touchAdminLogin(id: string) {
  const admin = getStore().admins.find((a) => a.id === id);
  if (admin) admin.last_login_at = new Date().toISOString();
}

export function updateAdminPasswordHash(id: string, newHash: string) {
  const admin = getStore().admins.find((a) => a.id === id);
  if (admin) admin.password_hash = newHash;
}
