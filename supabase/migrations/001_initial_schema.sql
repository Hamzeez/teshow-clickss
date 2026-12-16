-- ============================================================================
-- TESHOW-CLICKSS — PostgreSQL / Supabase Initial Schema & RLS Security Policies
-- Run in Supabase SQL Editor or via `supabase db push`
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Admin Roles Table (links to auth.users in Supabase)
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT 'Studio Administrator',
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('owner', 'admin', 'editor')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Helper function to check admin authorization inside RLS policies
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_profiles
    WHERE id = auth.uid() AND role IN ('owner', 'admin', 'editor')
  );
$$;

-- 2. Portfolio Categories
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  cover_image_url TEXT NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Portfolio Projects / Collections
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  cover_image_url TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  shoot_date TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  client_credit TEXT NOT NULL DEFAULT '',
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Project Photographs
CREATE TABLE IF NOT EXISTS public.project_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  thumbnail_url TEXT NOT NULL DEFAULT '',
  alt_text TEXT NOT NULL DEFAULT '',
  caption TEXT NOT NULL DEFAULT '',
  width INTEGER NOT NULL DEFAULT 1200,
  height INTEGER NOT NULL DEFAULT 1500,
  is_sample_plate BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Videos (Homepage Hero, Behind-the-Scenes, Project Reels)
CREATE TABLE IF NOT EXISTS public.videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  video_url TEXT NOT NULL,
  poster_url TEXT NOT NULL DEFAULT '',
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  placement TEXT NOT NULL DEFAULT 'bts' CHECK (placement IN ('hero', 'bts', 'project')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Photography Services
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  expect_text TEXT NOT NULL DEFAULT '',
  deliverables TEXT NOT NULL DEFAULT '',
  price_label TEXT NOT NULL DEFAULT 'Contact us for a personalised quote.',
  image_url TEXT NOT NULL DEFAULT '',
  whatsapp_template TEXT NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Site Settings (Key-Value CMS)
CREATE TABLE IF NOT EXISTS public.site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Conversion & Engagement Events (real tracked events only)
CREATE TABLE IF NOT EXISTS public.conversion_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL CHECK (event_type IN ('booking_cta_click', 'service_enquiry_click', 'whatsapp_redirect', 'project_view')),
  service_name TEXT NOT NULL DEFAULT '',
  project_slug TEXT NOT NULL DEFAULT '',
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_projects_category ON public.projects(category_id);
CREATE INDEX IF NOT EXISTS idx_projects_published ON public.projects(is_published, display_order);
CREATE INDEX IF NOT EXISTS idx_project_images_project ON public.project_images(project_id, display_order);
CREATE INDEX IF NOT EXISTS idx_videos_placement ON public.videos(placement, is_active);
CREATE INDEX IF NOT EXISTS idx_conversion_events_type ON public.conversion_events(event_type, created_at DESC);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Public visitors can ONLY read published content and log conversion events.
-- Only authenticated admins (public.is_admin()) can insert, update, or delete.
-- ============================================================================

ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversion_events ENABLE ROW LEVEL SECURITY;

-- Admin Profiles
CREATE POLICY "Admins read own profile" ON public.admin_profiles
  FOR SELECT USING (auth.uid() = id);

-- Categories
CREATE POLICY "Public read published categories" ON public.categories
  FOR SELECT USING (is_published = true OR public.is_admin());
CREATE POLICY "Admins manage categories" ON public.categories
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Projects
CREATE POLICY "Public read published projects" ON public.projects
  FOR SELECT USING (is_published = true OR public.is_admin());
CREATE POLICY "Admins manage projects" ON public.projects
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Project Images
CREATE POLICY "Public read images of published projects" ON public.project_images
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.is_published = true)
    OR public.is_admin()
  );
CREATE POLICY "Admins manage project images" ON public.project_images
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Videos
CREATE POLICY "Public read active videos" ON public.videos
  FOR SELECT USING (is_active = true OR public.is_admin());
CREATE POLICY "Admins manage videos" ON public.videos
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Services
CREATE POLICY "Public read published services" ON public.services
  FOR SELECT USING (is_published = true OR public.is_admin());
CREATE POLICY "Admins manage services" ON public.services
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Site Settings
CREATE POLICY "Public read site settings" ON public.site_settings
  FOR SELECT USING (true);
CREATE POLICY "Admins manage site settings" ON public.site_settings
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Conversion Events
CREATE POLICY "Public insert conversion events" ON public.conversion_events
  FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins read conversion events" ON public.conversion_events
  FOR SELECT USING (public.is_admin());

-- 9. Client Reviews (WhatsApp/DM review screenshots framed in Teeshow Clicks brand template)
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label TEXT NOT NULL,
  image_url TEXT NOT NULL,
  alt_text TEXT NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read published reviews" ON public.reviews
  FOR SELECT USING (is_published = true OR public.is_admin());
CREATE POLICY "Admins manage reviews" ON public.reviews
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ============================================================================
-- STORAGE BUCKET & POLICIES (Supabase Storage)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'portfolio-media',
  'portfolio-media',
  true,
  52428800,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public view portfolio media" ON storage.objects
  FOR SELECT USING (bucket_id = 'portfolio-media');

CREATE POLICY "Admins upload portfolio media" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'portfolio-media' AND public.is_admin());

CREATE POLICY "Admins update portfolio media" ON storage.objects
  FOR UPDATE USING (bucket_id = 'portfolio-media' AND public.is_admin());

CREATE POLICY "Admins delete portfolio media" ON storage.objects
  FOR DELETE USING (bucket_id = 'portfolio-media' AND public.is_admin());
