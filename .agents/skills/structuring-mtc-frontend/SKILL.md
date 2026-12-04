---
name: structuring-mtc-frontend
description: Use when adding, moving, or reviewing Astro routes, feature screen modules, shared components, UI primitives, layouts, or frontend imports in MTC EmDash.
---

# Structuring the MTC frontend

Place code by the workflow that owns it. [`AGENTS.md`](../../../AGENTS.md#frontend-architecture) defines the allowed paths, import directions, and EmDash server boundary. Read that section before choosing a path.

1. Trace the affected route to its screen, shell, components, and CMS reads. Search for actual consumers before moving a component. Reuse existing template components rather than creating compliant-looking duplicates.
2. Classify each new file using the ownership table. Keep a feature-only child beside the screen that uses it, even if a sibling proposed placing it in the root component folder. A cross-feature consumer may import an explicit entrypoint, never a private child. Three distinct current features trigger shared promotion; three URLs within one feature do not. A promoted `index.astro` renders the component itself; it is not a wrapper around the old import.
3. Keep URL parsing, HTTP outcomes, and cache registration at the route. Pass typed data into rendering components. For content access, also load `building-emdash-site`; follow the server boundary before adding client JS.
4. Before handing off, trace imports again for each added or moved file. For a relocation, verify that all consumers use the new entrypoint and no old file or re-export remains. Apply the review gate in `AGENTS.md` and report what you verified.

## Example: posts archive filter

| Needed | Placement |
| --- | --- |
| Parse filters and fetch the archive | `src/pages/posts/index.astro`. Validate URL input, handle query errors and register cache hints here. |
| Compose a substantial list screen and its private filter | `src/features/posts/components/PostsListModule/index.astro`, with `PostsFilters.astro` beside it. Existing files at `src/components/` are not precedent for new files there. |
| Pagination for category and tag | Reuse the existing `src/components/Pagination.astro` exception. Keep each route's cursor handling in that route. Do not import `PostsFilters.astro` from another feature. |
| Domain-free button, if an actual primitive is needed | `src/components/ui/Button.astro`. Prefer the native button with existing styles if that already works. |
