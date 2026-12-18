import {
	getEmDashCollection,
	getTaxonomyTermsWithCacheHint,
	type CacheHint,
	type CollectionFilter,
	type CollectionResult,
	type ContentEntry,
	type InferCollectionData,
	type TaxonomyTerm,
} from "emdash";
import { DEFAULT_LOCALE, normalizeLocale, type AppLocale } from "@/i18n/index";

function mergeCacheHints(
	a?: CacheHint | null,
	b?: CacheHint | null,
): CacheHint {
	const tags = [...new Set([...(a?.tags ?? []), ...(b?.tags ?? [])])];
	const merged: CacheHint = {};
	if (tags.length > 0) merged.tags = tags;
	if (a?.lastModified || b?.lastModified) {
		merged.lastModified = a?.lastModified ?? b?.lastModified;
	}
	return merged;
}

function getEntryTranslationKey<D>(entry: ContentEntry<D>): string {
	const data = entry.data as Record<string, unknown> | undefined;
	const group = data?.translationGroup ?? data?.translation_group;
	if (typeof group === "string" && group.length > 0) {
		return `group:${group}`;
	}
	return `slug:${entry.id}`;
}

function getTermTranslationKey(term: TaxonomyTerm): string {
	const record = term as unknown as Record<string, unknown>;
	const group = record.translationGroup ?? record.translation_group;
	if (typeof group === "string" && group.length > 0) {
		return `group:${group}`;
	}
	return `slug:${term.slug}`;
}

/**
 * Fetch an EmDash collection for the requested locale, automatically falling back
 * to Indonesian (`id`) entries for collections that have no translations yet or
 * are only partially translated.
 */
export async function getLocalizedCollection<
	T extends string,
	D = InferCollectionData<T>,
>(
	type: T,
	filter?: CollectionFilter & { locale?: AppLocale | string },
): Promise<CollectionResult<D>> {
	const locale = normalizeLocale(filter?.locale);
	const primary = await getEmDashCollection<T, D>(type, {
		...filter,
		locale,
	});

	if (locale === DEFAULT_LOCALE || primary.error) {
		return primary;
	}

	// Full fallback when the requested locale has no entries in this collection.
	if (primary.entries.length === 0) {
		const fallback = await getEmDashCollection<T, D>(type, {
			...filter,
			locale: DEFAULT_LOCALE,
		});
		return {
			...fallback,
			cacheHint: mergeCacheHints(primary.cacheHint, fallback.cacheHint),
		};
	}

	// If cursor pagination is active on an already-translated collection, keep primary cursor intact.
	if (filter?.cursor) {
		return primary;
	}

	// Partial-translation merge: prefer translated entries while preserving untranslated `id` entries.
	const fallback = await getEmDashCollection<T, D>(type, {
		...filter,
		locale: DEFAULT_LOCALE,
	});

	if (fallback.error || fallback.entries.length === 0) {
		return primary;
	}

	const primaryByKey = new Map<string, ContentEntry<D>>();
	for (const entry of primary.entries) {
		primaryByKey.set(getEntryTranslationKey(entry), entry);
	}

	const mergedEntries: ContentEntry<D>[] = [];
	const usedPrimaryKeys = new Set<string>();

	for (const fallbackEntry of fallback.entries) {
		const key = getEntryTranslationKey(fallbackEntry);
		const translated = primaryByKey.get(key);
		if (translated) {
			mergedEntries.push(translated);
			usedPrimaryKeys.add(key);
		} else {
			mergedEntries.push(fallbackEntry);
		}
	}

	// Keep any locale-only entries that have no counterpart in DEFAULT_LOCALE.
	for (const entry of primary.entries) {
		const key = getEntryTranslationKey(entry);
		if (!usedPrimaryKeys.has(key)) {
			mergedEntries.push(entry);
		}
	}

	const limitedEntries =
		filter?.limit && filter.limit > 0
			? mergedEntries.slice(0, filter.limit)
			: mergedEntries;

	return {
		entries: limitedEntries,
		nextCursor: fallback.nextCursor ?? primary.nextCursor,
		hasMore: fallback.hasMore ?? primary.hasMore,
		cacheHint: mergeCacheHints(primary.cacheHint, fallback.cacheHint),
	};
}

/**
 * Fetch taxonomy terms for the requested locale with automatic fallback to
 * Indonesian (`id`) for untranslated taxonomies or terms.
 */
export async function getLocalizedTaxonomyTerms(
	taxonomyName: string,
	options: { locale?: AppLocale | string; includeCounts?: boolean } = {},
): Promise<{ data: TaxonomyTerm[]; cacheHint: CacheHint }> {
	const locale = normalizeLocale(options.locale);
	const primary = await getTaxonomyTermsWithCacheHint(taxonomyName, {
		...options,
		locale,
	});

	if (locale === DEFAULT_LOCALE) {
		return primary;
	}

	const fallback = await getTaxonomyTermsWithCacheHint(taxonomyName, {
		...options,
		locale: DEFAULT_LOCALE,
	});

	if (primary.data.length === 0) {
		return {
			data: fallback.data,
			cacheHint: mergeCacheHints(primary.cacheHint, fallback.cacheHint),
		};
	}

	if (fallback.data.length === 0) {
		return primary;
	}

	const primaryByKey = new Map<string, TaxonomyTerm>();
	for (const term of primary.data) {
		primaryByKey.set(getTermTranslationKey(term), term);
	}

	const merged: TaxonomyTerm[] = [];
	const usedKeys = new Set<string>();

	for (const fallbackTerm of fallback.data) {
		const key = getTermTranslationKey(fallbackTerm);
		const translated = primaryByKey.get(key);
		if (translated) {
			merged.push(translated);
			usedKeys.add(key);
		} else {
			merged.push(fallbackTerm);
		}
	}

	for (const term of primary.data) {
		const key = getTermTranslationKey(term);
		if (!usedKeys.has(key)) {
			merged.push(term);
		}
	}

	return {
		data: merged,
		cacheHint: mergeCacheHints(primary.cacheHint, fallback.cacheHint),
	};
}

/**
 * Resolve a localized display label per entry ID from assigned taxonomy terms,
 * matching against `localizedTerms` by translationGroup or slug so labels
 * always render in the active locale even if linked to a default-locale term.
 */
export function buildEntryTaxonomyLabelMap(
	localizedTerms: TaxonomyTerm[],
	termsByEntry: Map<string, TaxonomyTerm[]>,
): Record<string, string> {
	const labelByGroup = new Map<string, string>();
	const labelBySlug = new Map<string, string>();

	for (const term of localizedTerms) {
		if (term.translationGroup) {
			labelByGroup.set(term.translationGroup, term.label);
		}
		labelBySlug.set(term.slug, term.label);
	}

	const result: Record<string, string> = {};
	for (const [entryId, assigned] of termsByEntry.entries()) {
		const first = assigned[0];
		if (!first) continue;
		result[entryId] =
			(first.translationGroup ? labelByGroup.get(first.translationGroup) : undefined) ??
			labelBySlug.get(first.slug) ??
			first.label;
	}

	return result;
}
