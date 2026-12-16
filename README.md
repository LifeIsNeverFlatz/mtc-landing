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

EmDash uses `seed/seed.json` during initial setup. Sample entries are only imported if an administrator selects them in the setup wizard. To explicitly apply seed changes to an existing test or staging database, run:

```bash
bun run db:seed
```

This runs `node scripts/seed.mjs` (`emdash seed seed/seed.json --on-conflict=update`), and automatically uploads any local media files from `./uploads` to the configured S3 bucket unless `STORAGE_DRIVER=local` is set. To sync existing `./uploads` media to S3 without re-running the database seed, run:

```bash
bun run db:sync-s3
```

Back up `data.db` beforehand and restart the server after seeding.

## Deploy with Podman and deployd

The staging example follows `LifeIsNeverFlatz/mtc-landing:staging`. Run Compose as the same Linux user that runs the `deployd` instance. The shared deploy script requires `podman-compose` 1.5 or newer.

1. On the deploy host, check out the `staging` branch at `/srv/mtc-emdash-staging`. Keep the checkout clean. Use separate checkouts, ports, runtime env files, and volumes for each environment.
2. Create `/etc/deployd/mtc-emdash-staging.app.env` from `.env.example`, readable only by the deploy user. Set `EMDASH_SITE_URL` to the staging HTTPS URL and provide a stable `EMDASH_ENCRYPTION_KEY` (run `bunx emdash secrets generate` for a new site). For S3, put the credentials in this file and set `MTC_MEDIA_DRIVER=s3` in a copy of `deploy/staging.env.example` before installing the instance. Compose selects the adapter at build time; it does not pass credentials into the build.
3. From the updated `webhook-deploy` checkout, install the instance with `sudo ./scripts/install.sh --instance mtc-emdash-staging --env-file /srv/mtc-emdash-staging/deploy/staging.env.example` (substitute your copy if you changed the defaults). Set up two hostnames in the tunnel: the site points to `http://127.0.0.1:4322`; the webhook hostname points to the deployd port printed by the installer. In GitHub, use the webhook URL ending in `/webhook`, JSON, and only push events.
4. For the first release without a push, run the following from the app checkout as the deploy user. Use `MTC_MEDIA_DRIVER=s3` on the same command if this environment uses S3.

   ```sh
   MTC_RUNTIME_ENV_FILE=/etc/deployd/mtc-emdash-staging.app.env MTC_PORT=4322 \
     podman compose -p mtc-emdash-staging up -d --build
   curl -fsS http://127.0.0.1:4322/_emdash/api/health
   ```

For a new database, complete setup at `/_emdash/admin` over the staging HTTPS hostname and include sample content if you want the entries from `seed/seed.json`. Keep setup access restricted to the operator until the first admin account exists. Then verify a CMS-backed page such as `/programs/food-and-beverage-production` and open a media URL before routing public traffic.

The `cms-data` volume keeps `data.db` and local `uploads/` across container replacements. If this environment already has CMS data, restore a backup of the database and matching media into the new deployment **before** first start, preserving the encryption key and storage mode. See [EmDash backups](https://docs.emdashcms.com/guides/backups/). Do not remove the volume or run `db:seed` on every push. On deploy failure, `deployd` rolls back the Git checkout only; it does not restore the previous image or database.

### Updating Bun for container builds

`BUN_VERSION` at the top of `Containerfile` pins Bun for deploys. To try an exact version from the [Bun releases](https://github.com/oven-sh/bun/releases) without editing the file, run `podman build --target bun --build-arg BUN_VERSION=<version> -f Containerfile .` from the project root, replacing `<version>` with the tag. This checks only the Bun image. To upgrade, change the pinned value and deploy to staging through deployd. Check that the `web` image builds with `bun install --frozen-lockfile` and that `/_emdash/api/health` returns `200` before promoting the change.

The new tag selects a different build image; deployd still reuses its Bun package cache. Leave `bun.lock` unchanged unless dependencies also need updating. `bun upgrade` on the host does not change the container build, and the running app still uses Node.js.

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
