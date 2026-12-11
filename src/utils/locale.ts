import { getI18nConfig } from "emdash";

/**
 * The default locale from the site's Astro `i18n` config, if it names a
 * language this runtime can format. Callers fall back to Indonesian when it's
 * undefined.
 */
export function getSiteLocale(overrideLocale?: string | null): string | undefined {
	const locale = overrideLocale || getI18nConfig()?.defaultLocale;
	if (!locale) return undefined;
	try {
		return Intl.DateTimeFormat.supportedLocalesOf(locale)[0];
	} catch {
		// Malformed tags such as "pt_BR" throw instead of matching nothing.
		return undefined;
	}
}

/** Formats a date in the active locale (defaulting to id-ID or site default). */
export function formatDate(
	date: Date,
	month: "long" | "short",
	locale?: string | null,
): string {
	const resolved =
		locale === "en"
			? "en-US"
			: locale === "id"
				? "id-ID"
				: (getSiteLocale(locale) ?? "id-ID");
	return date.toLocaleDateString(resolved, {
		year: "numeric",
		month,
		day: "numeric",
	});
}
