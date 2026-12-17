# MTC EmDash project standards

This site uses Astro for server-rendered pages and EmDash for content and administration.

## Commands

```bash
bun dev              # Start the Astro dev server
npx emdash types      # Regenerate TypeScript types from a running site
bun run typecheck    # Check Astro and TypeScript
```

The admin UI is at `http://localhost:4321/_emdash/admin`.

## Key Files

| File                     | Purpose                                                                            |
| ------------------------ | ---------------------------------------------------------------------------------- |
| `astro.config.mjs`       | Astro config with `emdash()` integration, database, and storage                    |
| `src/live.config.ts`     | EmDash loader registration (boilerplate -- don't modify)                           |
| `seed/seed.json`         | Schema definition + demo content (collections, fields, taxonomies, menus, widgets) |
| `emdash-env.d.ts`        | Generated types for collections (auto-regenerated on dev server start)             |
| `src/layouts/Base.astro` | Base layout with EmDash wiring (menus, search, page contributions)                 |
| `src/pages/`             | Astro route entrypoints and endpoints                                              |

## Skills

`AGENTS.md` owns the project rules. Before editing, load the skills that match the work:

- [structuring-mtc-frontend](.agents/skills/structuring-mtc-frontend/SKILL.md): Required for adding, moving, or reviewing frontend routes, feature modules, components, layouts, or their imports.
- [building-emdash-site](.agents/skills/building-emdash-site/SKILL.md): Site queries, Portable Text, schema, seed, menus, taxonomies, widgets, search, SEO, comments, and bylines.
- [creating-plugins](.agents/skills/creating-plugins/SKILL.md): EmDash plugins, hooks, storage, admin UI, API routes, and Portable Text block types.
- [emdash-cli](.agents/skills/emdash-cli/SKILL.md): Content management, seeding, type generation, and visual editing.

Start Codex at the project root so it discovers `.agents/skills/` even without Git metadata. Invoke `$structuring-mtc-frontend` in Codex or `/structuring-mtc-frontend` in Claude Code. The repository's `.claude/skills` symlink points to `.agents/skills/`; edit the canonical skill there.

## Documentation

The EmDash docs are available as an MCP server at `https://docs.emdashcms.com/mcp`. When you need to verify an API, hook, config option, field type, or pattern, call `search_docs` against the live documentation rather than relying on training-data recall. The docs reflect current behaviour; assumptions may not.

If the client has no EmDash MCP connection, verify the relevant API in the [official EmDash documentation](https://docs.emdashcms.com/) rather than guessing.

## Frontend architecture

Apply the `mtc-engine/web` ownership and reuse rules through Astro's file-based routing and server rendering. Do not transplant TanStack Router, Query, or a client API layer for EmDash content.

| Path | Ownership |
| --- | --- |
| `src/pages/` | Astro file-based routes and endpoints. Parse and validate request input, handle status and redirects, orchestrate route reads, register cache hints, and compose the screen and shell. Keep simple, single-use markup here; extract substantial feature screens. |
| `src/features/<feature>/components/<ScreenName>Module/index.astro` | Feature screen entrypoint. Keep private children beside the module; keep reusable feature-only components, validators, and helpers in the owning feature. Group list/detail and related screens by workflow, not URL. Create a subfeature only for a distinct workflow. |
| `src/components/shared/<ComponentName>/index.astro` | Reusable composed component with at least three distinct feature consumers. Keep private children beside the entrypoint. |
| `src/components/ui/` | Domain-free micro-components, such as a reusable `Button.astro` or `Badge.astro`. Accept typed UI props or slots; no CMS reads, feature rules, or request state. Reuse native elements or existing styles when no component is needed. |
| `src/components/layout/` | Site shell parts, such as a header or footer. Accept shell data via props; no feature workflows or CMS queries. |
| `src/layouts/` | Astro document/page shells and slots. Reuse `Base.astro` for the public shell. Keep common EmDash page contributions, navigation, and site settings here; no feature queries. |

### Placement and imports

1. Put new app-wide components only in `shared/`, `ui/`, or `layout/` under `src/components/`. Never add loose component files at its root, alternate component roots, empty folders, or generic `common` buckets.
2. Count current feature owners, not routes, variants, call sites, or future consumers. At one or two features, keep the component with its owner. For cross-feature reuse, the second feature may import `components/<ComponentName>/index.astro` from the owner, never its private children, queries, or validators. At three or more, move a genuinely reusable composed component to `shared/` when adding that reuse. Keep its name, update all imports, and remove the old path. This threshold does not apply to UI primitives or shell parts.
3. Routes may import feature entrypoints, shells, and `shared/` or `ui/` components. Features may import `shared/` and `ui/`; only the one-way feature-to-feature entrypoint reuse above is allowed. Shells may compose `layout/`, `shared/`, and `ui/`; layout parts may compose `shared/` and `ui/`; shared components may compose other shared components and UI. Layout parts, shared components, and UI primitives must not import features, routes, or shells. UI primitives may compose other UI primitives. No circular imports, deep imports into another owner's internals, or forwarding barrels. Use concrete file imports with `@/` for paths from `src/`, `./` for local files, and `@emdash-env` for generated types.
4. `src/components/{Byline,Pagination,PostCard}.astro` are explicit existing template exceptions. Reuse them; do not add peers at that root or duplicate them just to fit the new layout. Move them only when an in-scope change needs a relocation.
5. Create only files needed by the change. Keep component names in PascalCase and feature directory names in kebab-case. Define a typed `Props` contract for components that accept props; pass data down instead of reading request state from a reusable component. Keep component styles scoped; place theme overrides in `src/styles/theme.css`.

### Server and browser boundary

- Read feature content in route frontmatter or an owning feature's server-only query module when the query is reused or the route needs extraction. Keep HTTP concerns in routes. Pass the results into feature and reusable UI; rendering `emdash/ui` components is allowed. Keep query failures distinct from empty results and missing entries.
- Use `.astro` by default. Prefer native HTML/CSS or a small Astro script for interaction. Use a hydrated island only for interaction that needs it, and pass only the serializable public data it needs. Never import CMS query modules, database code, or secrets into client scripts or islands.

### Review gate

- For each new or moved component, identify its owner, consumers, and allowed imports. Reject new violations, even if typechecking passes. Do not reorganize unrelated files.
- For code changes, run `bun run typecheck`; verify affected routes and their changed behavior. For UI changes, check the rendered result on desktop and mobile, including keyboard interaction where applicable. Check relevant missing/empty/error or pagination cases for data changes. Report only checks actually run.

## EmDash rules

- All content pages must be server-rendered (`output: "server"`). No `getStaticPaths()` for CMS content.
- Image fields are objects (`{ src, alt }`), not strings. Use `<Image image={...} />` from `"emdash/ui"`.
- `entry.id` is the slug (for URLs). `entry.data.id` is the database ULID (for API calls like `getEntryTerms`).
- When Astro's cache is enabled, pass content-query hints to `Astro.cache.set(cacheHint)`. Use the `WithCacheHint` variants for site settings, menus, taxonomies, and widget areas rendered by cached routes.
- Taxonomy names in queries must match the seed's `"name"` field exactly (e.g., `"category"` not `"categories"`).

## This Template

A blog with posts, pages, categories, tags, full-text search, and RSS. Designed for personal writing, technical writing, indie newsletters, and anything where the writing is the product. Neutral editorial aesthetic: a framed layout with hairline rails, white cards on an off-white canvas, Inter with JetBrains Mono labels, and real article structure with bylines and reading time.

## Pages

| Page        | Path               | What it shows                                                                                                                  |
| ----------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| Home        | `/`                | Site title and tagline, featured post card (first post with an image), latest posts grid                                       |
| All posts   | `/posts`           | Post rows with thumbnails, excerpts, bylines, and tag chips; cursor pagination                                                 |
| Post detail | `/posts/[slug]`    | Tags, title, excerpt, featured image, then a three-column reading view: meta rail, body, table of contents and sidebar widgets |
| Search      | `/search`          | Full-text search over posts; matching title terms are highlighted                                                              |
| Page        | `/pages/[slug]`    | Static page content (Portable Text)                                                                                            |
| Category    | `/category/[slug]` | Card grid of posts in a category                                                                                               |
| Tag         | `/tag/[slug]`      | Card grid of posts with a tag                                                                                                  |
| RSS         | `/rss.xml`         | Generated feed                                                                                                                 |

## Schema

- `posts` collection: `title`, `featured_image`, `content` (Portable Text), `excerpt` (text).
- `pages` collection: `title`, `content` (Portable Text). Used for `/about` etc.
- Taxonomies: `category`, `tag`.
- Single `primary` menu (Home, About, Posts by default).

Site settings have `title` and `tagline`. The title renders in the header, the home page intro, and the footer; the tagline renders under the title in the home page intro and in the footer.

## Visual character

The palette is neutral: an off-white canvas (`--color-bg`), white surfaces (`--color-surface`), and near-black ink. `--color-brand` is ink too -- it drives buttons, links, focus rings, and the site monogram. Dark mode inverts the same scale.

Every page sits in a frame: two hairline rails run the full height of the page, and each full-width section (`.band`) is ruled off with a hairline that meets the rails at a small crosshair. Cards are white with a 1px ring and a soft shadow, and their images are inset so the corners stay concentric (`--radius-xl` card = `--radius-lg` image + `--card-padding`).

Type is **Inter** on `--font-body` for everything, with weight and size carrying the hierarchy. **JetBrains Mono** on `--font-mono` sets code and the small uppercase labels (`.eyebrow`) used for section names and meta. Page titles use `--font-size-display` with tight tracking; the home intro pairs the site title with the tagline as a muted second line.

The article layout is the standout feature: a meta rail (authors, date, reading time), a 680px body column, and a rail with the table of contents and sidebar widgets. Below 1100px it collapses to one column, the table of contents is hidden, and the widgets move under the article. Don't flatten it on desktop -- the layout signals "this is something to read".

## Customisation

Use Tailwind CSS 3 utilities (`tw-` prefix) for simple layout and spacing. Use complete class names in templates so the compiler can find them, and use existing CSS tokens instead of duplicating design values. Keep Preflight disabled; the site and the EmDash admin have their own styles. Keep scoped CSS for component rules that are clearer as CSS.

PostCSS runs Tailwind only on `src/styles/tailwind.css` and Autoprefixer on site styles. Use utility classes in markup rather than `@apply` in scoped styles. EmDash's packaged CSS is not reprocessed by these plugins.

Design tokens live in `src/styles/tokens.css` with their default values. To restyle the site, override tokens in `src/styles/theme.css`. Its unlayered declarations beat the `@layer base` defaults. Don't edit `tokens.css` or `Base.astro` to retheme the site.

Colours are defined with `light-dark(<light>, <dark>)`, so each token carries both modes. Overriding with a plain colour changes light and dark at once; use `light-dark()` in the override to keep them distinct. There is no separate dark palette to maintain. To give the site a colour, set `--color-brand`, `--color-brand-hover`, and `--color-on-brand` together: `--color-on-brand` defaults to near-black in dark mode, to sit on the light ink brand.

Webfonts are configured in `astro.config.mjs` under `fonts:`. To swap the body face, change the `name:` for the entry bound to `cssVariable: "--font-body"`. Good alternatives: Geist, IBM Plex Sans, Söhne (if you have a licence), Public Sans. If you want a serif-bodied blog, swap to a humanist serif like Source Serif, Crimson Pro, or Lora -- but then also raise `--font-size-base` to `1.0625rem` for readability. To give headings their own face (or use a system font) without touching the font pipeline, override `--font-heading` or `--font-body` in `theme.css`.

`Base.astro` imports [design-system.css](src/styles/design-system.css), which groups the [shared styles](docs/DESIGN-SYSTEM.md#2-arsitektur-lapisan-css--styling) every page uses: `.frame` (content width, aligned with the rails), `.band` and `.section` (full-width sections), `.intro`, `.eyebrow`, `.chip`, `.btn`, and `.post-grid`. Posts render through `src/components/PostCard.astro` (`card`, `feature`, and `row` variants) and bylines through `src/components/Byline.astro`.

CSS variables worth knowing (see `tokens.css` for the full list):

- `--color-brand`, `--color-brand-hover`, `--color-on-brand`, `--color-brand-ring`
- `--color-bg`, `--color-surface`, `--color-fill`, `--color-text`, `--color-text-secondary`, `--color-muted`, `--color-border`, `--color-ring`
- `--font-body`, `--font-heading`, `--font-mono`
- `--font-weight-heading` / `--font-weight-display` (both 600) -- heading weights; lower them if you switch to a serif
- `--font-size-display` -- page titles
- `--radius-sm` / `--radius` / `--radius-lg` / `--radius-xl` / `--radius-full`, `--card-padding`
- `--shadow-card`, `--shadow-card-hover`
- `--content-width` (680px) -- article body column
- `--wide-width` (1200px) -- the frame, rails included
- `--frame-margin` / `--frame-padding` -- space outside and inside the rails
- `--meta-col-width` (180px) / `--gutter-width` (200px) -- the article rails
- `--avatar-size-{xs,sm,md,lg}` -- byline avatar sizes

## What not to do

- Don't add a second accent colour or coloured section backgrounds. If the site needs a colour, it goes in `--color-brand`.
- Don't replace Inter with a display sans (Bebas, Anton, etc.). Headings rely on weight and size, not novelty faces.
- Don't break the frame: new sections should be `.band` elements with their content in a `.frame`, so the rails and rules line up.
- Don't collapse the article rails on desktop -- they're part of the reading experience.
- Don't use stock blog copy ("Welcome to my blog", "Stay tuned for more"). Write a real tagline that says what this blog is about.
- Don't seed the home page with three identical placeholder posts. If you only have one real post, show one real post.
- Comments are enabled on posts and rendered on the post detail page. Configure moderation before publishing the site, or remove `commentsEnabled` and the comments UI together.
