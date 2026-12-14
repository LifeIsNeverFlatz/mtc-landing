# MTC Internasional — EmDash CMS Website

Official website for **LPK Mitra Training Center (MTC) Internasional** (Denpasar, Bali), built with [Astro](https://astro.build/) and [EmDash CMS](https://docs.emdashcms.com/) on Node.js with SQLite and local media storage.

## Active Vocational Programs

1. **Food & Beverage Production (COOKERY)** — `/programs/food-and-beverage-production`
2. **Food & Beverage Service (WAITING)** — `/programs/food-and-beverage-service`
3. **Housekeeping** — `/programs/housekeeping`

## What's Included

- **Bilingual Support (Indonesian & English)** — Native Astro `i18n` + EmDash CMS translations (`id` default at `/`, `en` at `/en/...`, automatic `en -> id` fallback, `hreflang` tags, and header `ID | EN` pill switcher).
- **Floating Pill Header & Footer** — Clean navigation in Indonesian/English with dropdown submenu for active programs, elevated CTA footer, and Light Mode design tokens (`src/styles/theme.css`).
- **Floating WhatsApp Button & Universal Message** — Circular floating WhatsApp FAB on the bottom-right corner across all pages, powered by `whatsapp_number` and `whatsapp_default_message` in **EmDash Admin → Site Config**.
- **CMS-Managed 404 Page** — Content and quick-action buttons on `/404` and `/en/404` come directly from the `not-found` entry in the `pages` collection.
- **Program Detail Experience** — Open hairline competency hover matrix and connected step-by-step career progression timeline (`01 → 02 → 03 → 04`).
- **Interactive Campus Gallery & Alumni Testimonials** — Responsive Bento gallery with album filtering and lightbox viewer, plus an interactive stacked alumni testimonial deck.
- **Contact & Campus Info** — Direct campus contact cards, Google Maps embed, and categorized FAQ accordion (without redundant contact form clutter).
- **Editorial Blog, Taxonomies, Search & RSS** — Posts with reading time, category/tag archives, SEO metadata, and `/rss.xml`.

## Pages & Routes

All public routes support Indonesian (default) and English (`/en/...`):

| Page | Indonesian (Default) | English |
| --- | --- | --- |
| Homepage | `/` | `/en` |
| About Us | `/about-us` | `/en/about-us` |
| Programs List | `/programs` | `/en/programs` |
| Program Detail | `/programs/:slug` | `/en/programs/:slug` |
| Campus Gallery | `/gallery` | `/en/gallery` |
| Contact & FAQ | `/contact-us` | `/en/contact-us` |
| Articles / Blog | `/posts` | `/en/posts` |
| Single Article | `/posts/:slug` | `/en/posts/:slug` |
| Category Archive | `/category/:slug` | `/en/category/:slug` |
| Tag Archive | `/tag/:slug` | `/en/tag/:slug` |
| Dynamic CMS Pages | `/pages/:slug` | `/en/pages/:slug` |
| Search | `/search` | `/en/search` |
| 404 (CMS `not-found`) | `/404` | `/en/404` |
| RSS Feed | `/rss.xml` | — |
| EmDash Admin | `/_emdash/admin` | — |

## Internationalization (i18n) Architecture

Multilingual content is split cleanly between **EmDash CMS** and **static frontend UI copy**:

- **Astro Config (`astro.config.mjs`):**
  - `defaultLocale: "id"`, `locales: ["id", "en"]`, `fallback: { en: "id" }`, `routing: { prefixDefaultLocale: false }`.
  - Keeping `prefixDefaultLocale: false` is required so `/_emdash/admin` stays unprefixed.
- **Dynamic CMS Content (EmDash Admin & `seed/seed.json`):**
  - Pages, programs, FAQs, menus (`primary`, `footer_explore`, `footer_programs`), site config, taxonomies, and articles are translated via EmDash's built-in **Translations** panel (`locale` + `translation_group`).
  - Untranslated entries automatically fall back to Indonesian (`id`).
- **Static Frontend UI Copy (`src/i18n/`):**
  ```text
  src/i18n/
  ├── index.ts          # normalizeLocale, localizePath, switchLocalePath, getUiCopy
  ├── types.ts          # Strict TypeScript contracts keeping ID & EN keys in sync
  └── locales/
      ├── id/           # common.ts, home.ts, programs.ts, contact.ts, gallery.ts, posts.ts, not-found.ts
      └── en/           # common.ts, home.ts, programs.ts, contact.ts, gallery.ts, posts.ts, not-found.ts
  ```

## Managing Key Content in EmDash Admin

Open `http://localhost:4321/_emdash/admin`:

- **Universal WhatsApp Number & Default Message:** Go to **Site Config → `main`** and edit **Nomor WhatsApp (62...)** (`whatsapp_number`) and **Pesan Default WhatsApp** (`whatsapp_default_message`).
- **404 Page Content:** Go to **Pages → `not-found`** (supports both `id` and `en` translations).
- **Navigation Menus:** Edit `primary`, `footer_explore`, and `footer_programs` for each locale (`id` and `en`).

## Infrastructure

- **Runtime:** Node.js (`@astrojs/node` standalone adapter)
- **Database:** SQLite (`./data.db`)
- **Media Storage:** S3-compatible object storage (`scripts/s3-dated-storage.mjs` wrapping `emdash/storage/s3` with `assets/YYYY/MM/DD/<key>` WITA folder prefixes, plus optional `STORAGE_DRIVER=local` fallback to `./uploads`)
- **Framework:** Astro + EmDash CMS + Tailwind CSS 3 (`tw-` prefix, Preflight disabled)

## Environment Variables (S3 Storage)

Copy `.env.example` to `.env` and fill in your S3-compatible storage credentials (never commit `.env`):

```env
S3_ENDPOINT=
S3_ACCESS_KEY_ID=your-access-key-id
S3_SECRET_ACCESS_KEY=your-secret-access-key
S3_BUCKET=your-bucket-name
S3_BUCKET_NAME=your-bucket-name
S3_FORCE_PATH_STYLE=true
S3_REGION=us-east-1
# Optional: set STORAGE_DRIVER=local to force ./uploads even when S3_* vars are filled
```

Storage selection (`scripts/storage-env.mjs`) follows these rules in both `astro.config.mjs` and `scripts/seed.mjs`:

1. `STORAGE_DRIVER=local` → always uses local `./uploads` storage (and skips S3 upload during `bun run db:seed`).
2. `STORAGE_DRIVER=s3` → always uses the S3 adapter (useful when building in CI/Docker where `S3_*` secrets are injected only at runtime).
3. `STORAGE_DRIVER` unset → validates the 4 required S3 variables (`S3_ENDPOINT`, `S3_BUCKET` or `S3_BUCKET_NAME`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`). If all 4 are filled, S3 is used automatically; if any are empty, it safely falls back to local `./uploads`.

When S3 is active, `scripts/s3-dated-storage.mjs` automatically stores EmDash media objects under `assets/YYYY/MM/DD/<storage_key>` (using 2-digit WITA / `Asia/Makassar` dates decoded deterministically from each ULID key), while keeping the database `storage_key` flat and relative (never storing full URLs) and leaving internal EmDash prefixes (`backups/`, `transfers/`) untouched.

EmDash reads `S3_*` variables at runtime so secrets are never bundled into `dist/`. When running the production Node server directly, load `.env` (for example `node --env-file=.env ./dist/server/entry.mjs`) or inject the environment variables via your hosting/container runtime.

## Getting Started

```bash
bun install
bun run db:seed
bun dev
```

Open `http://localhost:4321/_emdash/admin` for the admin UI, and `http://localhost:4321` (Indonesian) or `http://localhost:4321/en` (English) for the site.

### Updating Database Seed (Staging / Existing DB)

EmDash only applies `seed/seed.json` automatically on first boot when the database is empty. When deploying or merging updates to `seed/seed.json` on an environment that already has an existing `data.db` (e.g., staging), run:

```bash
bun run db:seed
```

This runs `node scripts/seed.mjs` (`emdash seed seed/seed.json --on-conflict=update`), and automatically uploads any local media files from `./uploads` to the configured S3 bucket unless `STORAGE_DRIVER=local` is set. To sync existing `./uploads` media to S3 without re-running the database seed, run:

```bash
bun run db:sync-s3
```

Back up `data.db` beforehand and restart the server after seeding.

## Scripts & Verification

```bash
bun dev              # Start Astro dev server
bun run lint:styles  # Check CSS token compliance (no hardcoded hex, HSL, or px radii)
bun run typecheck    # Run astro check
bun run verify       # Run lint:styles + astro check
bun run build        # Lint styles and build production SSR bundle
npx emdash types     # Regenerate emdash-env.d.ts from the running instance
```

## See Also

- [EmDash Documentation](https://docs.emdashcms.com/)
- [Project Standards (`AGENTS.md`)](./AGENTS.md)
