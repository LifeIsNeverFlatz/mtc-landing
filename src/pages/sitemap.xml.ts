import type { APIRoute } from "astro";
import {
	getEmDashCollection,
	getSiteSettingsWithCacheHint,
	getTaxonomyTermsWithCacheHint,
	type ContentEntry,
	type ImageValue,
} from "emdash";
import { sql, type Kysely } from "kysely";
import { localizePath, type AppLocale } from "@/i18n/index";
import { resolveOgImageUrl } from "@/utils/og-image";
import { resolvePublicOrigin } from "@/utils/public-origin";
import { DEFAULT_OG_BANNER_PATH } from "@/utils/site-identity";

export const prerender = false;

const SPECIAL_PAGE_SLUGS = new Set([
	"home",
	"about-us",
	"gallery",
	"contact-us",
	"not-found",
]);

const STATIC_HUB_ROUTES: Array<{ path: string; pageSlug?: string }> = [
	{ path: "/", pageSlug: "home" },
	{ path: "/about-us", pageSlug: "about-us" },
	{ path: "/programs" },
	{ path: "/posts" },
	{ path: "/events" },
	{ path: "/gallery", pageSlug: "gallery" },
	{ path: "/contact-us", pageSlug: "contact-us" },
];

interface SitemapAlternate {
	hreflang: string;
	href: string;
}

interface SitemapUrlNode {
	loc: string;
	lastmod?: string;
	image?: string;
	alternates: SitemapAlternate[];
}

const XML_ESCAPE_MAP: Record<string, string> = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	'"': "&quot;",
	"'": "&apos;",
};

function escapeXml(str: string): string {
	return str.replace(/[&<>"']/g, (ch) => XML_ESCAPE_MAP[ch] ?? ch);
}

function toIsoDate(value?: Date | string | null): string | undefined {
	if (!value) return undefined;
	const parsed = value instanceof Date ? value : new Date(value);
	return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
}

interface SitemapEntryShape {
	id: string;
	updatedAt?: Date | string | null;
	publishedAt?: Date | string | null;
	translationGroup?: string | null;
	translation_group?: string | null;
}

function translationKey<D extends SitemapEntryShape>(entry: ContentEntry<D>): string {
	const group =
		entry.data.translationGroup ?? entry.data.translation_group;
	if (typeof group === "string" && group.length > 0) {
		return `group:${group}`;
	}
	return `slug:${entry.id}`;
}

async function fetchNoindexSet(
	db: Kysely<any> | undefined,
): Promise<Set<string>> {
	if (!db) return new Set();
	try {
		const res = await sql<{ collection: string; content_id: string }>`
			SELECT collection, content_id FROM _emdash_seo
			WHERE seo_no_index = 1
		`.execute(db);
		return new Set(res.rows.map((r) => `${r.collection}:${r.content_id}`));
	} catch {
		return new Set();
	}
}

function buildBilingualPairs<D extends SitemapEntryShape>(params: {
	collection: string;
	origin: string;
	idEntries: Array<ContentEntry<D>>;
	enEntries: Array<ContentEntry<D>>;
	noindexSet: Set<string>;
	pathForSlug: (slug: string, locale: AppLocale) => string;
	imageForEntry?: (entry: ContentEntry<D>) => ImageValue | null | undefined;
	filterEntry?: (entry: ContentEntry<D>) => boolean;
}): SitemapUrlNode[] {
	const {
		collection,
		origin,
		idEntries,
		enEntries,
		noindexSet,
		pathForSlug,
		imageForEntry,
		filterEntry,
	} = params;

	const groups = new Map<
		string,
		{ id?: ContentEntry<D>; en?: ContentEntry<D> }
	>();

	for (const entry of idEntries) {
		if (filterEntry && !filterEntry(entry)) continue;
		if (noindexSet.has(`${collection}:${entry.data.id}`)) continue;
		const key = translationKey(entry);
		const existing = groups.get(key) ?? {};
		existing.id = entry;
		groups.set(key, existing);
	}

	for (const entry of enEntries) {
		if (filterEntry && !filterEntry(entry)) continue;
		if (noindexSet.has(`${collection}:${entry.data.id}`)) continue;
		const key = translationKey(entry);
		const existing = groups.get(key) ?? {};
		existing.en = entry;
		groups.set(key, existing);
	}

	const nodes: SitemapUrlNode[] = [];
	for (const pair of groups.values()) {
		const idUrl = pair.id
			? `${origin}${pathForSlug(pair.id.id, "id")}`
			: undefined;
		const enUrl = pair.en
			? `${origin}${pathForSlug(pair.en.id, "en")}`
			: undefined;

		const alternates: SitemapAlternate[] = [];
		if (idUrl) alternates.push({ hreflang: "id", href: idUrl });
		if (enUrl) alternates.push({ hreflang: "en", href: enUrl });
		const xDefault = idUrl ?? enUrl;
		if (xDefault) alternates.push({ hreflang: "x-default", href: xDefault });

		if (pair.id && idUrl) {
			nodes.push({
				loc: idUrl,
				lastmod: toIsoDate(
					(pair.id.data.updatedAt as Date | string | undefined) ??
						(pair.id.data.publishedAt as Date | string | undefined),
				),
				image: imageForEntry
					? resolveOgImageUrl(imageForEntry(pair.id), origin)
					: undefined,
				alternates,
			});
		}

		if (pair.en && enUrl) {
			nodes.push({
				loc: enUrl,
				lastmod: toIsoDate(
					(pair.en.data.updatedAt as Date | string | undefined) ??
						(pair.en.data.publishedAt as Date | string | undefined),
				),
				image: imageForEntry
					? resolveOgImageUrl(imageForEntry(pair.en), origin)
					: undefined,
				alternates,
			});
		}
	}

	return nodes;
}

export const GET: APIRoute = async ({ locals, url, cache }) => {
	const emdashLocals = locals.emdash as { db?: Kysely<any> } | undefined;

	const [
		siteSettingsResult,
		noindexSet,
		pagesId,
		pagesEn,
		programsId,
		programsEn,
		postsId,
		postsEn,
		eventsId,
		eventsEn,
		categoriesId,
		categoriesEn,
		tagsId,
		tagsEn,
	] = await Promise.all([
		getSiteSettingsWithCacheHint(),
		fetchNoindexSet(emdashLocals?.db),
		getEmDashCollection("pages", { locale: "id", limit: 200 }),
		getEmDashCollection("pages", { locale: "en", limit: 200 }),
		getEmDashCollection("programs", {
			locale: "id",
			orderBy: { display_order: "asc" },
			limit: 200,
		}),
		getEmDashCollection("programs", {
			locale: "en",
			orderBy: { display_order: "asc" },
			limit: 200,
		}),
		getEmDashCollection("posts", {
			locale: "id",
			orderBy: { published_at: "desc" },
			limit: 500,
		}),
		getEmDashCollection("posts", {
			locale: "en",
			orderBy: { published_at: "desc" },
			limit: 500,
		}),
		getEmDashCollection("events", {
			locale: "id",
			orderBy: { event_date: "desc" },
			limit: 200,
		}),
		getEmDashCollection("events", {
			locale: "en",
			orderBy: { event_date: "desc" },
			limit: 200,
		}),
		getTaxonomyTermsWithCacheHint("category", {
			locale: "id",
			includeCounts: true,
		}),
		getTaxonomyTermsWithCacheHint("category", {
			locale: "en",
			includeCounts: true,
		}),
		getTaxonomyTermsWithCacheHint("tag", {
			locale: "id",
			includeCounts: true,
		}),
		getTaxonomyTermsWithCacheHint("tag", {
			locale: "en",
			includeCounts: true,
		}),
	]);

	if (cache?.enabled) {
		const hints = [
			siteSettingsResult.cacheHint,
			pagesId.cacheHint,
			pagesEn.cacheHint,
			programsId.cacheHint,
			programsEn.cacheHint,
			postsId.cacheHint,
			postsEn.cacheHint,
			eventsId.cacheHint,
			eventsEn.cacheHint,
			categoriesId.cacheHint,
			categoriesEn.cacheHint,
			tagsId.cacheHint,
			tagsEn.cacheHint,
		];
		for (const hint of hints) {
			if (hint) cache.set(hint);
		}
	}

	const origin = resolvePublicOrigin(url, siteSettingsResult.data?.url);
	const pageBySlugId = new Map(pagesId.entries.map((p) => [p.id, p]));
	const pageBySlugEn = new Map(pagesEn.entries.map((p) => [p.id, p]));

	const urls: SitemapUrlNode[] = [];

	// 1. Canonical hub & core pages (both ID and EN)
	for (const hub of STATIC_HUB_ROUTES) {
		const idEntry = hub.pageSlug ? pageBySlugId.get(hub.pageSlug) : undefined;
		const enEntry = hub.pageSlug ? pageBySlugEn.get(hub.pageSlug) : undefined;

		if (
			idEntry &&
			noindexSet.has(`pages:${idEntry.data.id}`) &&
			(!enEntry || noindexSet.has(`pages:${enEntry.data.id}`))
		) {
			continue;
		}

		const idUrl = `${origin}${localizePath(hub.path, "id")}`;
		const enUrl = `${origin}${localizePath(hub.path, "en")}`;
		const alternates: SitemapAlternate[] = [
			{ hreflang: "id", href: idUrl },
			{ hreflang: "en", href: enUrl },
			{ hreflang: "x-default", href: idUrl },
		];

		const defaultImage =
			hub.path === "/" ? `${origin}${DEFAULT_OG_BANNER_PATH}` : undefined;

		urls.push({
			loc: idUrl,
			lastmod: toIsoDate(idEntry?.data.updatedAt),
			image: defaultImage,
			alternates,
		});
		urls.push({
			loc: enUrl,
			lastmod: toIsoDate(enEntry?.data.updatedAt ?? idEntry?.data.updatedAt),
			image: defaultImage,
			alternates,
		});
	}

	// 2. Additional custom CMS pages under /pages/{slug}
	urls.push(
		...buildBilingualPairs({
			collection: "pages",
			origin,
			idEntries: pagesId.entries,
			enEntries: pagesEn.entries,
			noindexSet,
			filterEntry: (entry) => !SPECIAL_PAGE_SLUGS.has(entry.id),
			pathForSlug: (slug, locale) => localizePath(`/pages/${slug}`, locale),
		}),
	);

	// 3. Training programs
	urls.push(
		...buildBilingualPairs({
			collection: "programs",
			origin,
			idEntries: programsId.entries,
			enEntries: programsEn.entries,
			noindexSet,
			pathForSlug: (slug, locale) => localizePath(`/programs/${slug}`, locale),
			imageForEntry: (entry) => entry.data.featured_image,
		}),
	);

	// 4. News / blog posts
	urls.push(
		...buildBilingualPairs({
			collection: "posts",
			origin,
			idEntries: postsId.entries,
			enEntries: postsEn.entries,
			noindexSet,
			pathForSlug: (slug, locale) => localizePath(`/posts/${slug}`, locale),
			imageForEntry: (entry) => entry.data.featured_image,
		}),
	);

	// 5. Campus events
	urls.push(
		...buildBilingualPairs({
			collection: "events",
			origin,
			idEntries: eventsId.entries,
			enEntries: eventsEn.entries,
			noindexSet,
			pathForSlug: (slug, locale) => localizePath(`/events/${slug}`, locale),
			imageForEntry: (entry) => entry.data.image,
		}),
	);

	// 6. Active category and tag archives (only populated terms)
	const taxonomySets = [
		{ prefix: "/category", idTerms: categoriesId.data, enTerms: categoriesEn.data },
		{ prefix: "/tag", idTerms: tagsId.data, enTerms: tagsEn.data },
	];
	for (const { prefix, idTerms, enTerms } of taxonomySets) {
		const activeSlugs = new Set<string>();
		for (const term of [...idTerms, ...enTerms]) {
			if ((term.count ?? 0) > 0) activeSlugs.add(term.slug);
		}
		for (const slug of [...activeSlugs].sort()) {
			const idUrl = `${origin}${localizePath(`${prefix}/${slug}`, "id")}`;
			const enUrl = `${origin}${localizePath(`${prefix}/${slug}`, "en")}`;
			const alternates: SitemapAlternate[] = [
				{ hreflang: "id", href: idUrl },
				{ hreflang: "en", href: enUrl },
				{ hreflang: "x-default", href: idUrl },
			];
			urls.push({ loc: idUrl, alternates });
			urls.push({ loc: enUrl, alternates });
		}
	}

	const lines: string[] = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
	];

	for (const node of urls) {
		lines.push("  <url>");
		lines.push(`    <loc>${escapeXml(node.loc)}</loc>`);
		if (node.lastmod) {
			lines.push(`    <lastmod>${escapeXml(node.lastmod)}</lastmod>`);
		}
		if (node.image) {
			lines.push("    <image:image>");
			lines.push(`      <image:loc>${escapeXml(node.image)}</image:loc>`);
			lines.push("    </image:image>");
		}
		for (const alt of node.alternates) {
			lines.push(
				`    <xhtml:link rel="alternate" hreflang="${escapeXml(alt.hreflang)}" href="${escapeXml(alt.href)}" />`,
			);
		}
		lines.push("  </url>");
	}

	lines.push("</urlset>");

	return new Response(lines.join("\n"), {
		status: 200,
		headers: {
			"Content-Type": "application/xml; charset=utf-8",
			"Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
		},
	});
};
