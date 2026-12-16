export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  cover_image_url: string;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  project_count?: number;
}

export interface ProjectImage {
  id: string;
  project_id: string;
  url: string;
  thumbnail_url: string;
  alt_text: string;
  caption: string;
  width: number;
  height: number;
  is_sample_plate: boolean;
  display_order: number;
  created_at: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  category_id: string | null;
  category_name?: string;
  category_slug?: string;
  cover_image_url: string;
  description: string;
  shoot_date: string;
  location: string;
  client_credit: string;
  seo_title: string;
  seo_description: string;
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
  images?: ProjectImage[];
}

export interface VideoItem {
  id: string;
  title: string;
  description: string;
  video_url: string;
  poster_url: string;
  project_id: string | null;
  placement: "hero" | "bts" | "project";
  is_active: boolean;
  display_order: number;
  created_at: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  expect_text: string;
  deliverables: string;
  price_label: string;
  image_url: string;
  whatsapp_template: string;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface ReviewItem {
  id: string;
  label: string;
  image_url: string;
  alt_text: string;
  display_order: number;
  is_published: boolean;
  created_at: string;
}

export interface SiteSettings {
  brand_name: string;
  logo_url: string;
  whatsapp_number: string;
  instagram_url: string;
  tiktok_url: string;
  business_email: string;
  location_text: string;
  hero_headline: string;
  hero_subheadline: string;
  hero_video_url: string;
  hero_poster_url: string;
  about_headline: string;
  about_body: string;
  about_philosophy: string;
  about_image_url: string;
  booking_headline: string;
  booking_subheadline: string;
  footer_tagline: string;
  seo_title: string;
  seo_description: string;
}

export interface ConversionSummary {
  booking_cta_click: number;
  service_enquiry_click: number;
  whatsapp_redirect: number;
  project_view: number;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "owner" | "admin" | "editor";
  last_login_at: string | null;
}
