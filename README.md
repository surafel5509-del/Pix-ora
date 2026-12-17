# PIXORA — Discover. Inspire. Create.

A premium **visual discovery & media search platform**: search, browse, save, organize and
download images and videos from **authorized third-party media APIs**.

> **Pixora is NOT an upload platform.** Users can never upload, submit, publish or host
> media. All discoverable content comes from licensed providers through their official APIs.

---

## Stack

| Layer | Tech |
| --- | --- |
| Frontend | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, Framer Motion, Lucide icons |
| Backend | Next.js server routes, unified media-provider service |
| Database & Auth | Supabase (PostgreSQL + Row Level Security, Supabase Auth) |
| Deployment | Vercel |

## Features

- Premium light-mode design (white + elegant yellow `#FFC928`), fully responsive with mobile bottom navigation
- Homepage hero with type selector (All / Images / Videos), trending chips and a live collage
- Pinterest-style masonry across `/explore`, `/images`, `/videos`, `/search`, `/trending`, `/categories/[slug]`
- Advanced filters: orientation, dominant color, sort (relevance/popular/newest), duration & resolution (videos)
- Infinite scrolling, autocomplete suggestions, recent + trending searches, persistent search history
- Image detail pages (dimensions, license, creator attribution, related images, more from creator)
- Video detail pages with custom player: play/pause, volume, progress, fullscreen, **playback speed & resolution switcher**
- Authorized downloads (proxy limited to approved provider hosts) with download history
- Real authentication: signup (strength meter, validation, terms), login (email **or username**), password reset, email verification callback, protected routes
- Profiles with bio/website/avatar, follow system, public collections
- Favorites, collections (create/rename/delete, public/private, cover), synced via RLS
- Notification center (read/unread, mark all, delete, unread badge)
- Personal dashboard (stats, recent downloads/searches, quick access)
- Settings: profile, security, password, privacy, notification & download preferences, connected accounts, subscription, **delete account**
- Pricing + billing with honest payment-provider state (no fake payment success)
- Protected **admin dashboard**: metrics, user & role management, category management, featured collections, reports queue, platform config, media-source status
- SEO: unique titles/descriptions, Open Graph, `sitemap.xml`, `robots.txt`, semantic & accessible markup

## Media providers

| Provider | Media | Auth | Status |
| --- | --- | --- | --- |
| [Pexels](https://www.pexels.com/api/) | images, videos | `PEXELS_API_KEY` | ⚙️ key required |
| [Pixabay](https://pixabay.com/api/docs/) | images, videos | `PIXABAY_API_KEY` | ⚙️ key required |
| [Openverse](https://docs.openverse.org/) | images | **keyless** (`OPENVERSE_API_KEY` optional, raises limits) | ✅ active |
| [Wikimedia Commons](https://www.mediawiki.org/wiki/API:Main_page) | images, videos | **keyless** | ✅ active |

Search always queries every configured provider in parallel, normalizes results into one
`MediaItem` shape, and interleaves them. If a provider fails or a key is missing the UI
shows an honest **partial-results / configuration** state — never fake data.

Live status is visible in the site footer and at `/admin?tab=sources`.

## Environment variables

```bash
# required — Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

# optional — media providers (search works keyless without them)
PEXELS_API_KEY=
PIXABAY_API_KEY=
OPENVERSE_API_KEY=              # optional; raises keyless anonymous rate limits

# optional — platform
ADMIN_EMAILS=you@example.com      # comma-separated admin grants
NEXT_PUBLIC_SITE_URL=https://your-domain
STRIPE_SECRET_KEY=                # enables real upgrade checkout
```

## Local development

```bash
npm install
cp .env.example .env.local   # fill in Supabase values
npm run dev                  # http://localhost:3000
```

### Database

The full schema lives in [`db/schema.sql`](db/schema.sql) — tables, indexes, triggers,
seeds (16 categories, 4 media sources, platform settings) and **Row Level Security**
policies. Apply it to a Supabase project (SQL editor or `supabase db push`).

Key tables: `profiles`, `user_roles`, `media_sources`, `categories`, `collections`,
`collection_items`, `favorites`, `follows`, `notifications`, `downloads`,
`search_history`, `subscriptions`, `payment_records`, `reports`, `platform_settings`,
`user_settings`.

### Auth setup notes

- Email/password auth works out of the box (Supabase Auth).
- Email verification: Supabase sends confirmation links to `NEXT_PUBLIC_SITE_URL`/`/auth/callback`.
  To make signup instant, set **Auth → Confirm email = OFF** in the Supabase dashboard.
- Google OAuth: configure Google credentials under Supabase Auth → Providers → Google.

### Payments

`/api/billing/checkout` records a **pending** payment intent and returns an honest
“payments not configured” error until `STRIPE_SECRET_KEY` is set. Wire a Stripe Checkout
Session + webhook there to go live — Pixora never marks a payment successful without
provider verification.

## Deployment (Vercel)

```bash
npm i -g vercel && vercel
```

1. Push the repo to GitHub and import it in Vercel (framework auto-detected: **Next.js**).
2. Add the environment variables above to the project.
3. Deploy. Update Supabase **Auth → Site URL** to the production URL.

## Security

- Server-side API keys — never shipped to the client bundle
- Supabase **RLS on every table**; users can only read/write their own data
- Download proxy restricted to an allow-list of provider hosts (SSRF protection)
- Admin routes guarded by role (`profiles.role`) + `ADMIN_EMAILS`
- Input validation on all forms and API routes; protected routes via middleware

## License & attribution

Media remains licensed by its original creators/providers (Pexels License, Pixabay
Content License, Creative Commons, …). Every detail page links to the source page and
shows license information. Subscriptions cover **platform features only** and never
change media licensing.
