# TESHOW-CLICKSS — Setup, Deployment & Studio Admin Guide

## 1. Brand Audit & Asset Inventory Summary

Public inspection of the official social accounts:
- **Instagram** (`https://www.instagram.com/teeshow_clickss/`): Returned HTTP 429 rate-limiting to unauthenticated automated requests. No posts or private contact details were bypassed or scraped.
- **TikTok** (`https://www.tiktok.com/@teeshow_clicks`): Profile header loaded publicly (`Teeshow_clicks` — `Lagos Photographer`, bio: `LIFESTYLE.FASHION.BRAND.EVENT.PORTRAIT`, `Dm For Collaborations & Inquiries`), monochrome camera silhouette + cursive `"Teeshow Clicks"` logo. The video feed grid returned a platform error.

Because original client photographs and reels could not be retrieved without bypassing platform protections, the initial database is seeded with **5 verified disciplines** (Fashion, Portrait, Lifestyle, Brand, Event) and **5 clearly flagged sample editorial plates** (`is_sample_plate = 1`). Replace them with Teshow-Clickss's original photographs, videos, and high-res logo directly through `/admin`.

---

## 2. Architecture Overview

- **Frontend**: Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Framer Motion
- **Backend & API**: Server-side Next.js Route Handlers with Zod validation, scrypt password hashing, HMAC-SHA256 HttpOnly session cookies, and rate limiting
- **Database**:
  - **Built-in Persistent SQLite (`better-sqlite3`)** at `./data/teshow-clickss.db` — works immediately out of the box with zero external setup
  - **Production Supabase / PostgreSQL Migration**: Included at `supabase/migrations/001_initial_schema.sql` with full Row Level Security (RLS) and `portfolio-media` Storage Bucket policies
- **Media Optimization**: Automatic `sharp` image orientation, max-2400px WebP conversion, and 720px thumbnail generation while preserving original aspect ratios

---

## 3. Installation & Running Locally

```bash
cp .env.example .env.local
# Edit .env.local to set AUTH_SESSION_SECRET, ADMIN_INITIAL_EMAIL, ADMIN_INITIAL_PASSWORD
npm install
npm rebuild better-sqlite3
npm run dev
```

Open `http://localhost:3000` for the public website and `http://localhost:3000/admin` for the Studio Admin Dashboard.

### Connecting Supabase (Optional Managed PostgreSQL + Storage)
1. Create a Supabase project.
2. Open the **SQL Editor** and run `supabase/migrations/001_initial_schema.sql`.
3. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` (or your hosting provider's environment variables).
4. Uploaded images and videos will automatically route to your `portfolio-media` Supabase Storage bucket.

### Backup Strategy
- **Local / VPS deployment**: Schedule a daily backup of `./data/teshow-clickss.db` and `./public/uploads/`.
- **Supabase deployment**: Enable Supabase automated daily database backups and Point-in-Time Recovery (PITR).

---

## 4. Owner's Studio Admin Guide (No Coding Required)

### A. How to Log Into the Admin Dashboard
1. Visit `/admin` (or click **Studio Admin** in the website footer).
2. Enter the admin email and password configured in your `.env.local` (`ADMIN_INITIAL_EMAIL` / `ADMIN_INITIAL_PASSWORD`).
3. After signing in for the first time, go to **Settings & WhatsApp** &rarr; **Update Admin Password** to set your private password.

### B. How to Upload New Photographs & Replace Sample Plates
1. In `/admin`, open **Portfolio & Import**.
2. Click **+ New Project** (or click **Edit** on an existing sample project to replace its plates).
3. Enter the **Project Title**, select a **Category**, and add optional date, location, and editorial description.
4. Click **Upload Photos** and select one or multiple JPG, PNG, or WebP files. Each image is automatically optimized and thumbnailed while keeping its natural aspect ratio.
5. Click the **Star** icon on any photo to set it as the project's Cover Image, use the **Up / Down** arrows to reorder plates, add optional captions, and click **Save Project**.
6. Ensure **Published on Public Website** is checked (and optionally **Featured on Homepage**).

### C. How to Create Portfolio Categories
1. Open **Categories** in `/admin`.
2. Enter the **Category Name** (e.g. `Weddings`, `Studio`, `Editorial`), upload a **Cover Image**, and write a short description.
3. Click **Add Category**. It immediately appears in the Homepage Discipline Index, Footer, and Portfolio filter bar.

### D. How to Update the Homepage Background Video
1. Open **Videos & Hero Reel** in `/admin`.
2. Enter a title, choose **Homepage Background Hero** as placement, and click **Upload MP4** (MP4 or WebM up to 80 MB — keep hero reels compressed under ~10 MB for fast mobile loading).
3. Upload a crisp **Poster Image** fallback (shown while loading or when a visitor prefers reduced motion).
4. Keep **Set immediately as Homepage Hero Background Video** checked and click **Save Video**.
5. You can switch between uploaded videos at any time by clicking **Use as Hero**.

### E. How to Change the WhatsApp Booking Number
1. Open **Settings & WhatsApp** in `/admin`.
2. In **WhatsApp Booking Number**, enter your business WhatsApp number in international format with digits only (no `+`, spaces, or dashes — e.g. `2348012345678` for Nigeria or `447700900123` for UK).
3. Verify the green preview link (`https://wa.me/...`) and click **Save Website Settings**.
4. Every **Book a Session** and **Book This Service** button across the website updates immediately.
