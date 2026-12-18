# MTC Internasional — EmDash CMS Website

Official website for **LPK Mitra Training Center (MTC) Internasional** (Denpasar, Bali), built with [Astro](https://astro.build/) and [EmDash CMS](https://docs.emdashcms.com/) on Node.js with SQLite and local or S3-compatible media storage.

Working in `src/`? Start with the [frontend folder guide](./docs/FRONTEND-STRUCTURE.md) for file placement, import aliases, and examples from the site.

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
- **Framework:** Astro + EmDash CMS + Tailwind CSS 3 (no prefix, Preflight disabled)

## Environment, storage and seed

See [Environment and seed guide](docs/ENVIRONMENT-AND-SEED.md) for staging, production, SILO, and existing databases.

For a new development checkout, use Node 24 and Bun. Copy the template once and set a stable development encryption key.

```bash
bun install
cp -n .env.example .env.development
bunx emdash secrets generate --write .env.development
bun run db:seed
bun dev
```

Open `http://localhost:4321/_emdash/admin` for the admin UI, and `http://localhost:4321` (Indonesian) or `http://localhost:4321/en` (English) for the site.

Set `APP_ENV=development`, `APP_ENV=staging`, or `APP_ENV=production` in the project root `.env` once. Shell and CI overrides take priority. The default is `development`. Set `STORAGE_DRIVER=local` for project uploads or `STORAGE_DRIVER=s3` for SILO. Rebuild after switching drivers. `bun run db:seed` imports media directly into the selected storage. S3 imports need no local upload directory or extra command. Seed skips existing collections and entries by default. Switching drivers does not migrate existing media. For a legacy database with a required `posts.excerpt`, follow the [migration steps](docs/ENVIRONMENT-AND-SEED.md#database-lama).

## Deploy with Podman and deployd

See the [VPS setup and GitHub webhook guide (Bahasa Indonesia)](docs/DEPLOY-VPS.md) for a fresh server, Cloudflare Tunnel, first deployment and troubleshooting.

The [webhook receiver and installer](deploy/) live in this repository. Install Go 1.22+, Git, Podman, `catatonit` and `podman-compose` 1.5+ on the systemd host. The installer uses a dedicated `mtc-deployd` binary and systemd template. Each push builds and replaces only `web`, then waits for its health check.

| Instance / Compose project | Branch | Site on host | Installer input |
| --- | --- | --- | --- |
| mtc-emdash-staging | staging | 127.0.0.1:4322 | [staging](deploy/staging.env.example) |
| mtc-emdash-production | main | 127.0.0.1:4321 | [production](deploy/production.env.example) |

1. Clone the matching branch into `/srv/<instance>` on the host. The script skips the checkout’s root `.env` and passes the external app file to Compose. For existing installations, preserve the Compose project name and volume.
2. From the root of this checkout, install the receiver for the Linux user who owns the checkout and runs rootless Podman. Replace `deploy` with that username. Set `DEPLOY_WEBHOOK_SECRET` (at least 32 bytes) in the private copy before installation. For production replace `staging` with `production` and use a separate secret. Skip the copy step if the private file already exists.

   ```sh
   install -m 600 ./deploy/staging.env.example "$HOME/mtc-staging.env"
   nano "$HOME/mtc-staging.env"
   sudo ./deploy/scripts/install.sh --user deploy --env staging --no-start --env-file "$HOME/mtc-staging.env"
   ```

3. Create `/etc/mtc-deployd/mtc-emdash-staging.app.env` from [.env.example](.env.example) owned by the deploy user with mode 600. Set the HTTPS site URL, stable encryption key, `STORAGE_DRIVER=s3` and [SILO settings](docs/ENVIRONMENT-AND-SEED.md#silo-dan-docker). Keep these separate from the generated `/etc/mtc-deployd/mtc-emdash-staging.env` containing the webhook secret. The script uses the app file for both Compose interpolation and runtime. Only the storage driver goes into the image build.
4. Start the instance with `sudo systemctl enable --now mtc-deployd@mtc-emdash-staging`. Route the webhook hostname to the installer’s listen port and configure GitHub to send JSON push events to `/webhook` with the same webhook secret. Point the site tunnel to the site port in the table. For production substitute `mtc-emdash-production` and run the manual script with `production` on port 4321.
5. For a first release without a push, run these commands from the staging checkout as the deploy user. Use the same provider as deployd.

   ```sh
   /etc/mtc-deployd/scripts/podman.sh staging
   curl -fsS http://127.0.0.1:4322/_emdash/api/health
   ```

After changing the receiver, unit or deploy script, run `sudo ./deploy/scripts/install.sh --binary-only` and restart the affected systemd instances. This preserves instance settings.

For a new installation, restrict site access until the first admin account exists. To import the bundled content and media, follow the [one-time seed instructions](docs/ENVIRONMENT-AND-SEED.md#menjalankan-seed-di-volume-docker) with the same project name and app file. Complete setup at `/_emdash/admin` and verify a CMS page and an image before opening public access.

The `cms-data` volume keeps `data.db` and local `uploads/` across container replacements. If this environment already has CMS data, restore a backup of the database and matching media into the new deployment **before** first start, preserving the encryption key and storage mode. See [EmDash backups](https://docs.emdashcms.com/guides/backups/). Do not remove the volume or run `db:seed` on every push. On deploy failure, `deployd` rolls back the Git checkout only; it does not restore the previous image or database.

### Updating Bun for container builds

`BUN_VERSION` at the top of `Dockerfile` pins Bun for deploys. To try an exact version from the [Bun releases](https://github.com/oven-sh/bun/releases) without editing the file, run `podman build --target bun --build-arg BUN_VERSION=<version> -f Dockerfile .` from the project root, replacing `<version>` with the tag. This checks only the Bun image. To upgrade, change the pinned value and deploy to staging through deployd. Check that the `web` image builds with `bun install --frozen-lockfile` and that `/_emdash/api/health` returns `200` before promoting the change.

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
