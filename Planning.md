# GUCC v2 – New Next.js + TypeScript + MongoDB + Cloudinary Project Plan

This document describes a **completely new project** (new repository) that:

- **Does not modify the existing `gucc` project**.
- **Re-creates the public-facing website exactly like the current GUCC site** (same pages, layout, and design as much as possible).
- Adds a **new backend** using **MongoDB**, **Cloudinary**, and an **admin panel** with **RBAC** (superadmin + dynamic moderators).
- Provides a **blog system** with both **custom posts in MongoDB** and **posts fetched from Hashnode**.

The existing `gucc` codebase is treated only as a **UI/UX reference**.

---

## 1. High-Level Overview

- **Project name (suggested)**: `gucc-v2` (separate repo).
- **Primary goals**
  - **Frontend**: Public site that visually matches the current GUCC site.
  - **Backend**: New data layer in MongoDB (no dependency on legacy storage).
  - **Media**: All images and assets managed through Cloudinary.
  - **Admin panel**: Role-based management (superadmin + dynamic moderators) for all content.
  - **Blog**: Combined feed from custom MongoDB posts and Hashnode posts.

- **Tech Stack**
  - **Framework**: Next.js (App Router) + TypeScript.
  - **UI**: Tailwind CSS + component library (similar to shadcn/ui).
  - **Database**: MongoDB (Atlas recommended) via **Mongoose**.
  - **Auth**: NextAuth.js (Auth.js) + Mongo adapter + credentials provider for admins.
  - **Media**: Cloudinary (uploads + transformations).
  - **External blog**: Hashnode GraphQL API.

---

## 2. New Project Setup

### 2.1. Create New Repository & App

1. **Create new repo** (e.g. `gucc-v2`).
2. In that repo, run:
   - `npx create-next-app@latest gucc-v2 --typescript --eslint --tailwind --app`.
3. Confirm:
   - `app/` directory exists (App Router).
   - TypeScript is enabled.

### 2.2. Install Required Dependencies

In the new project:

- **DB & Models**
  - `mongoose`
  - `@types/mongoose` (dev)

- **Auth**
  - `next-auth`

- **Validation & Utilities** (optional but recommended)
  - `zod`

- **Blog / MDX (optional)**
  - `next-mdx-remote` or MDX tooling if rich content is needed for custom posts.

- **Other tooling**
  - `prettier`, ESLint plugins as needed.

### 2.3. Environment Management

Create `.env.local` with (example keys):

- `MONGODB_URI`
- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL` (for production)
- `SUPERADMIN_EMAIL`
- `SUPERADMIN_PASSWORD`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `HASHNODE_HOST` (e.g. `gucc.hashnode.dev`)

Never commit `.env.local`.

---

## 3. MongoDB Design (Greenfield)

### 3.1. Connection Utility

1. Create `lib/db/mongoose.ts` in the **new project**:
   - Implement a singleton Mongoose connection using `MONGODB_URI`.
   - Export `connectToDatabase()` or `dbConnect()`.

### 3.2. Core Collections & Schemas

All schemas live in `models/` in the new project.

- **User**
  - `email: string` (unique)
  - `name: string`
  - `passwordHash: string` (for credentials auth)
  - `roles: string[]` (e.g. `['superadmin']`, `['moderator']`)
  - `avatarUrl?: string` (Cloudinary URL)
  - `createdAt`, `updatedAt`

- **BlogPost (custom)**
  - `title: string`
  - `slug: string` (unique)
  - `summary: string`
  - `content: string` (Markdown or similar)
  - `coverImageUrl?: string`
  - `tags: string[]`
  - `status: 'draft' | 'published'`
  - `publishedAt?: Date`
  - `authorId: ObjectId (User)`
  - `source: 'custom'`

- **Event**
  - `title: string`
  - `slug: string`
  - `description: string`
  - `date: Date`
  - `location?: string`
  - `bannerUrl?: string`
  - `links: { label: string; url: string }[]`

- **Contest**
  - `title: string`
  - `slug: string`
  - `timestamp: Date`
  - `type: string`
  - `teams: { name: string; members: string[]; rank?: number; achievement?: string }[]`
  - `links: { contest?: string; problemset?: string; standings?: string; editorial?: string; practice?: string }`

- **Collaboration**
  - `name: string`
  - `imageUrl: string`
  - `description: string`
  - `order?: number`

- **FormLink**
  - `title: string`
  - `slug: string`
  - `url: string`

Add indexes for frequently queried fields: `slug`, `roles`, etc.

---

## 4. Auth & RBAC (New System)

### 4.1. NextAuth Setup in New Project

1. Add `app/api/auth/[...nextauth]/route.ts` with NextAuth config.
2. Use **credentials provider** for admin login:
   - Email + password.
   - Verify against `User` collection (`passwordHash` with bcrypt).
3. Use **MongoDB adapter** (or custom) for persisting sessions and users if needed.

### 4.2. Roles & Permissions

1. Store roles directly on `User.roles` array.
2. Seed a **superadmin** user on first deploy:
   - Script uses `SUPERADMIN_EMAIL` and `SUPERADMIN_PASSWORD`.
   - Sets `roles = ['superadmin']`.
3. Helpers (new project, e.g. `lib/auth/roles.ts`):
   - `isSuperadmin(user)`
   - `isModerator(user)`
   - `hasRole(user, role)`

### 4.3. Moderator Lifecycle

1. Only superadmin can:
   - Create moderators (new `User` documents).
   - Add/remove `moderator` role from users.
2. Moderators can manage content (posts, events, contests, forms, etc.) but **cannot**:
   - Promote/demote users.
   - Change roles.

### 4.4. Protecting Admin Routes

1. Add `middleware.ts` in new project:
   - If path matches `/admin/**`, require an authenticated NextAuth session.
2. On server actions / API routes under `/admin`:
   - Fetch session server-side.
   - Check `isModerator` / `isSuperadmin` before performing DB actions.

---

## 5. Admin Panel (New Project Only)

### 5.1. Admin Routes

In the **new project** create under `app/admin`:

- `/admin` – dashboard (stats, quick links).
- `/admin/users` – list users.
- `/admin/moderators` – manage moderators (superadmin-only actions here).
- `/admin/blog` – CRUD for custom blog posts.
- `/admin/events` – CRUD for events.
- `/admin/contests` – CRUD for contests.
- `/admin/collaborations` – CRUD for collaborations.
- `/admin/forms` – manage form links.
- `/admin/media` – simple Cloudinary asset listing / links.

### 5.2. Layout & UX

1. `app/admin/layout.tsx`:
   - Sidebar navigation with sections above.
   - Topbar with logged-in admin name + logout button.
2. Each section gets:
   - Table view (list items, pagination, search/filter where needed).
   - Create / edit forms in dialogs or dedicated pages.
   - Delete with confirmation.
3. Conditional rendering:
   - Superadmin-only components (promote/demote, delete user) hidden/disabled for moderators.

---

## 6. Cloudinary Integration (New Project)

### 6.1. Setup

1. Install `cloudinary` SDK.
2. In new project, configure env vars:
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`

### 6.2. Upload Strategy

Recommended: **client → Cloudinary → MongoDB URL** flow for admin-only uploads.

1. Admin uploads from UI (e.g. file input).
2. Either:
   - Use Cloudinary upload widget with unsigned preset, or
   - Call `/api/admin/upload` which streams the file to Cloudinary.
3. Store the returned `secure_url` in MongoDB (e.g. `coverImageUrl`, `bannerUrl`).

### 6.3. Usage

- Use Cloudinary URLs in components for:
  - Event banners
  - Contest images
  - Collaboration logos
  - User avatars

---

## 7. Blog System (Custom + Hashnode)

### 7.1. Architecture

- Custom posts stored in `BlogPost` collection (new MongoDB).
- Hashnode posts fetched via GraphQL using `HASHNODE_HOST`.
- `/blog` in new project:
  - Fetch custom posts from Mongo.
  - Fetch latest posts from Hashnode.
  - Merge into single array, sort by `publishedAt`.

### 7.2. Custom Blog Flow

1. Admin creates/edit posts in `/admin/blog` (new project only).
2. Each post can be draft/published.
3. On publish, show in `/blog` listing and `/blog/[slug]`.

### 7.3. Hashnode Integration in New Project

1. Create `lib/hashnode/client.ts` and `lib/hashnode/queries.ts`.
2. Use fetch or `graphql-request` to call Hashnode.
3. On `/blog/[slug]` page in new project:
   - First query MongoDB for custom post.
   - If not found, query Hashnode by slug.
   - Render whichever is found.

---

## 8. Public Site: Matching Existing GUCC UI (New Project)

The new project must visually match the current GUCC site. Use the current `gucc` repo **only as reference**.

### 8.1. Routes to Implement in New Project

- `/` – Home page with hero, about, stats, messages, collaborations scroll, featured events.
- `/events` – Events list with search and filters (upcoming/past).
- `/contests` – Contest history table.
- `/contests/[id]` – Detailed contest view.
- `/collaborations` – Collaborations grid.
- `/executives/[year]` – Executive committee pages.
- `/blog` – Combined blog (custom + Hashnode).
- `/blog/[slug]` – Post detail (custom or Hashnode).
- `/forms` – Public list of form links.
- `/socials` – Social links or any existing public pages.

### 8.2. Data Source Strategy (New Project)

- All dynamic data (events, contests, collaborations, executives, forms, custom blog posts) are read from MongoDB through the new models.
- Seed initial records in MongoDB by manually inserting data based on current site content (one-time operation or script).

### 8.3. UI Implementation Notes

- Re-create components (hero, cards, tables, scroll sections) in the new project using Tailwind and a component library.
- Use the existing GUCC site only as a **design guideline**; no code sharing is required.

---

## 9. Security, Validation, and Performance

### 9.1. Security

1. Validate all payloads with `zod` or similar.
2. Ensure only superadmin can modify user roles.
3. All admin operations must check session and roles server-side.
4. Keep all secrets in `.env` and only read them server-side.

### 9.2. Performance

1. Add indexes on `slug`, `roles`, timestamps.
2. Use ISR / caching for public routes, especially `/`, `/events`, `/contests`, `/blog`, `/blog/[slug]`.
3. Cache Hashnode responses or use revalidation to avoid rate/latency issues.

---

## 10. Current Implementation Status

### ✅ COMPLETED

1. **Scaffolded new Next.js project** `gucc-v2` with TypeScript, Tailwind, App Router ✓
2. **Installed core dependencies**: 
   - `mongoose`, `@types/mongoose` ✓
   - `next-auth`, `bcrypt`, `@types/bcrypt` ✓
   - `zod` ✓
   - `cloudinary` ✓
   - `graphql-request` ✓
3. **Created MongoDB connection utility** at `lib/db/mongoose.ts` ✓
4. **Defined all Mongoose models** in `models/`:
   - `User.ts` ✓
   - `BlogPost.ts` ✓
   - `Event.ts` ✓
   - `Contest.ts` ✓
   - `Collaboration.ts` ✓
   - `FormLink.ts` ✓
5. **Copied all public pages and components** from old `gucc` project:
   - `/app/page.tsx` (home), `/app/layout.tsx`, `/app/globals.css` ✓
   - `/app/events`, `/app/contests`, `/app/collaborations` ✓
   - `/app/executives`, `/app/blog`, `/app/forms`, `/app/socials` ✓
   - `/app/certificates` ✓
   - `/components` (navbar, footer, hero, UI components) ✓
   - `/lib` (blog helpers, utilities) ✓
   - `/data` (JSON files - to be migrated to MongoDB) ✓
   - `/public` (images, fonts, assets) ✓

---

### 🚧 IN PROGRESS / TODO

#### Phase 1: Install Missing UI Dependencies & Fix Imports

1. **Install UI dependencies from old project** (needed for components to work):
   ```bash
   npm install @radix-ui/react-avatar @radix-ui/react-dialog @radix-ui/react-label \
   @radix-ui/react-scroll-area @radix-ui/react-select @radix-ui/react-slider \
   @radix-ui/react-slot @radix-ui/react-tabs class-variance-authority clsx \
   date-fns lucide-react next-themes react-countup tailwind-merge \
   tailwindcss-animate next-mdx-remote rehype-autolink-headings \
   rehype-code-titles rehype-prism-plus rehype-slug remark-gfm three \
   react-confetti react-draggable react-zoom-pan-pinch @vercel/og \
   html2canvas jspdf qrcode @types/qrcode @types/three
   ```

2. **Create `.env.local`** with all required environment variables:
   - `MONGODB_URI`
   - `NEXTAUTH_SECRET`
   - `NEXTAUTH_URL`
   - `SUPERADMIN_EMAIL` / `SUPERADMIN_PASSWORD`
   - `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET`
   - `HASHNODE_HOST`

#### Phase 2: Adapt Pages to Use MongoDB (Instead of JSON)

3. **Replace JSON imports with MongoDB queries**:
   - `/app/page.tsx`: Fetch events from `Event` model instead of `events.json`
   - `/app/events/page.tsx`: Fetch from `Event` model
   - `/app/contests/page.tsx`: Fetch from `Contest` model
   - `/app/contests/[id]/page.tsx`: Query single contest by ID
   - `/app/collaborations/page.tsx`: Fetch from `Collaboration` model
   - `/app/forms/page.tsx`: Fetch from `FormLink` model

4. **Create seed script** to populate MongoDB with existing data from JSON files:
   - Script location: `scripts/seed.ts`
   - Read from `/data/*.json`
   - Insert into MongoDB collections

#### Phase 3: NextAuth + RBAC Setup

5. **Configure NextAuth**:
   - Create `app/api/auth/[...nextauth]/route.ts`
   - Set up credentials provider
   - Implement password verification with bcrypt
   - Add session callbacks for roles

6. **Create role helpers** at `lib/auth/roles.ts`:
   - `isSuperadmin(user)`
   - `isModerator(user)`
   - `hasRole(user, role)`

7. **Create superadmin seed script** at `scripts/seed-superadmin.ts`

8. **Add middleware** at `middleware.ts`:
   - Protect `/admin/**` routes
   - Redirect to `/auth/login` if not authenticated

#### Phase 4: Admin Panel Implementation

9. **Create admin login page** at `/app/auth/login/page.tsx`

10. **Build admin layout** at `/app/admin/layout.tsx`:
    - Sidebar navigation
    - Topbar with user info + logout
    - Protected layout wrapper

11. **Create admin dashboard** at `/app/admin/page.tsx`:
    - Stats overview (total events, posts, users, etc.)
    - Quick links to all sections

12. **Implement admin sections**:
    - `/app/admin/users/page.tsx` - List all users
    - `/app/admin/moderators/page.tsx` - Manage moderators (superadmin only)
    - `/app/admin/events/page.tsx` - CRUD for events
    - `/app/admin/contests/page.tsx` - CRUD for contests
    - `/app/admin/collaborations/page.tsx` - CRUD for collaborations
    - `/app/admin/blog/page.tsx` - CRUD for custom blog posts
    - `/app/admin/forms/page.tsx` - CRUD for form links
    - `/app/admin/media/page.tsx` - Cloudinary asset management

13. **Create server actions** for each admin section:
    - `app/admin/events/actions.ts`
    - `app/admin/contests/actions.ts`
    - etc.

#### Phase 5: Cloudinary Integration

14. **Create Cloudinary upload API route** at `/app/api/admin/upload/route.ts`

15. **Add Cloudinary upload component** for admin forms:
    - Image upload widget or custom form
    - Store returned URLs in MongoDB

#### Phase 6: Blog System (Custom + Hashnode)

16. **Set up Hashnode client**:
    - Already copied from old project: `lib/blog/`
    - Verify GraphQL queries work with current API

17. **Create admin blog CRUD**:
    - `/app/admin/blog/page.tsx` - List custom posts
    - `/app/admin/blog/create/page.tsx` - Create new post
    - `/app/admin/blog/[id]/edit/page.tsx` - Edit existing post

18. **Update public blog pages**:
    - `/app/blog/page.tsx` - Merge custom posts from MongoDB + Hashnode posts
    - `/app/blog/[slug]/page.tsx` - Try MongoDB first, then Hashnode

#### Phase 7: Testing & Optimization

19. **Add validation** with Zod schemas for all forms and API routes

20. **Add logging and error handling**:
    - Wrap DB calls in try-catch
    - Log errors appropriately
    - User-friendly error messages

21. **Optimize performance**:
    - Add MongoDB indexes on `slug`, `roles`, `publishedAt`, etc.
    - Use ISR for public pages
    - Cache Hashnode responses

22. **Test all features**:
    - Public pages display correctly
    - Admin login works
    - RBAC works (superadmin vs moderator)
    - CRUD operations work
    - Blog integration works

#### Phase 8: Deployment

23. **Deploy to Vercel** (or similar):
    - Set all environment variables
    - Configure MongoDB Atlas connection
    - Test production build
    - Verify all features work in production

---

## 11. Quick Start Guide (After Status Update)

### Immediate Next Steps:

1. **Install missing dependencies**:
   ```bash
   cd ~/Desktop/GUCC-Ammar/gucc-v2
   npm install [copy command from Phase 1 above]
   ```

2. **Create `.env.local`** with your MongoDB connection string and other secrets

3. **Run seed script** to populate MongoDB with existing data from JSON files

4. **Start development server**:
   ```bash
   npm run dev
   ```

5. **Begin implementing NextAuth** and admin panel
