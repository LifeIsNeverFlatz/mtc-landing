import { commonEn } from "./locales/en/common";
import { contactEn } from "./locales/en/contact";
import { eventsEn } from "./locales/en/events";
import { galleryEn } from "./locales/en/gallery";
import { homeEn } from "./locales/en/home";
import { notFoundEn } from "./locales/en/not-found";
import { postsEn } from "./locales/en/posts";
import { programsEn } from "./locales/en/programs";
import { searchEn } from "./locales/en/search";
import { commonId } from "./locales/id/common";
import { contactId } from "./locales/id/contact";
import { eventsId } from "./locales/id/events";
import { galleryId } from "./locales/id/gallery";
import { homeId } from "./locales/id/home";
import { notFoundId } from "./locales/id/not-found";
import { postsId } from "./locales/id/posts";
import { programsId } from "./locales/id/programs";
import { searchId } from "./locales/id/search";
import type { AppLocale, UiCopy } from "./types";

export type { AppLocale, UiCopy } from "./types";

export const DEFAULT_LOCALE: AppLocale = "id";
export const SUPPORTED_LOCALES: readonly AppLocale[] = ["id", "en"] as const;

export function normalizeLocale(raw?: string | null): AppLocale {
	const value = (raw ?? "").trim().toLowerCase();
	if (value === "en" || value.startsWith("en-")) return "en";
	return "id";
}

export function isExternalOrSpecialHref(href: string): boolean {
	return (
		/^https?:\/\//i.test(href) ||
		href.startsWith("mailto:") ||
		href.startsWith("tel:") ||
		href.startsWith("#") ||
		href.startsWith("/_emdash")
	);
}

/** Remove a leading `/en` prefix from an internal pathname. */
export function stripLocalePrefix(pathname: string): string {
	const cleaned = pathname.replace(/\/+$/, "") || "/";
	if (cleaned === "/en") return "/";
	if (cleaned.startsWith("/en/")) return cleaned.slice(3) || "/";
	return cleaned;
}

/** Prefix an internal URL path with `/en` when `locale === "en"`, keeping `id` unprefixed. */
export function localizePath(href: string, locale: AppLocale): string {
	if (!href || isExternalOrSpecialHref(href)) return href;
	if (!href.startsWith("/")) return href;

	const hashIdx = href.indexOf("#");
	const hash = hashIdx >= 0 ? href.slice(hashIdx) : "";
	const withoutHash = hashIdx >= 0 ? href.slice(0, hashIdx) : href;

	const queryIdx = withoutHash.indexOf("?");
	const query = queryIdx >= 0 ? withoutHash.slice(queryIdx) : "";
	const rawPath = queryIdx >= 0 ? withoutHash.slice(0, queryIdx) : withoutHash;

	const basePath = stripLocalePrefix(rawPath);
	const nextPath =
		locale === "en"
			? basePath === "/"
				? "/en"
				: `/en${basePath}`
			: basePath;

	return `${nextPath}${query}${hash}`;
}

/** Build the target URL for the language switcher from the current path & search query. */
export function switchLocalePath(
	currentPath: string,
	targetLocale: AppLocale,
	currentSearch = "",
): string {
	const base = localizePath(currentPath, targetLocale);
	return currentSearch ? `${base}${currentSearch}` : base;
}

const UI_COPY: Record<AppLocale, UiCopy> = {
	id: {
		...commonId,
		home: homeId,
		program: programsId,
		contact: contactId,
		gallery: galleryId,
		posts: postsId,
		events: eventsId,
		notFound: notFoundId,
		search: searchId,
	},
	en: {
		...commonEn,
		home: homeEn,
		program: programsEn,
		contact: contactEn,
		gallery: galleryEn,
		posts: postsEn,
		events: eventsEn,
		notFound: notFoundEn,
		search: searchEn,
	},
};

export function getUiCopy(locale: AppLocale): UiCopy {
	return UI_COPY[locale] ?? UI_COPY.id;
}
