import type { AppLocale } from "@/i18n/index";
import type { SiteConfigData } from "@/utils/site-config";
import {
	DEFAULT_BRAND_EMBLEM_PATH,
	DEFAULT_OG_BANNER_PATH,
} from "@/utils/site-identity";

export type JsonLdGraph = Record<string, unknown>;

const JSONLD_LT_RE = /</g;
const JSONLD_GT_RE = />/g;
const JSONLD_U2028_RE = /\u2028/g;
const JSONLD_U2029_RE = /\u2029/g;

/**
 * Safely serialize JSON-LD for embedding inside `<script type="application/ld+json">`.
 * Escapes `<`, `>`, and JS line terminators to prevent script-breakout XSS.
 */
export function safeJsonLdSerialize(value: unknown): string {
	return JSON.stringify(value)
		.replace(JSONLD_LT_RE, "\\u003c")
		.replace(JSONLD_GT_RE, "\\u003e")
		.replace(JSONLD_U2028_RE, "\\u2028")
		.replace(JSONLD_U2029_RE, "\\u2029");
}

function cleanGraph(obj: JsonLdGraph): JsonLdGraph {
	const out: JsonLdGraph = {};
	for (const [key, value] of Object.entries(obj)) {
		if (value === undefined || value === null || value === "") continue;
		if (Array.isArray(value)) {
			const cleanedArr = value
				.map((item) =>
					item && typeof item === "object" && !Array.isArray(item)
						? cleanGraph(item as JsonLdGraph)
						: item,
				)
				.filter((item) => item !== undefined && item !== null && item !== "");
			if (cleanedArr.length > 0) out[key] = cleanedArr;
		} else if (typeof value === "object") {
			const nested = cleanGraph(value as JsonLdGraph);
			if (Object.keys(nested).length > 0) out[key] = nested;
		} else {
			out[key] = value;
		}
	}
	return out;
}

/** Extract clean plain text from Portable Text blocks (e.g., for FAQPage answers). */
export function portableTextToPlainText(blocks: unknown): string {
	if (!Array.isArray(blocks)) return "";
	const paragraphs: string[] = [];
	for (const block of blocks) {
		if (!block || typeof block !== "object") continue;
		const rec = block as { _type?: unknown; children?: unknown };
		if (rec._type !== "block" || !Array.isArray(rec.children)) continue;
		const text = rec.children
			.map((child) =>
				child && typeof child === "object" && typeof (child as { text?: unknown }).text === "string"
					? (child as { text: string }).text
					: "",
			)
			.join("")
			.replace(/\s+/g, " ")
			.trim();
		if (text) paragraphs.push(text);
	}
	return paragraphs.join("\n").trim();
}

export function buildOrganizationJsonLd(params: {
	origin: string;
	siteTitle: string;
	siteTagline: string;
	siteConfig: SiteConfigData;
}): JsonLdGraph {
	const { origin, siteTitle, siteTagline, siteConfig } = params;
	return cleanGraph({
		"@context": "https://schema.org",
		"@type": ["EducationalOrganization", "LocalBusiness"],
		"@id": `${origin}/#organization`,
		name: siteConfig.institutionName || siteTitle,
		alternateName: siteTitle,
		url: origin,
		description: siteTagline,
		logo: {
			"@type": "ImageObject",
			url: `${origin}${DEFAULT_BRAND_EMBLEM_PATH}`,
			width: 183,
			height: 180,
		},
		image: `${origin}${DEFAULT_OG_BANNER_PATH}`,
		telephone: siteConfig.phoneTel || undefined,
		email: siteConfig.email || undefined,
		hasMap: siteConfig.mapsDirectionsUrl || undefined,
		address: {
			"@type": "PostalAddress",
			streetAddress: siteConfig.address,
			addressLocality: "Denpasar",
			addressRegion: "Bali",
			postalCode: "80222",
			addressCountry: "ID",
		},
		geo: {
			"@type": "GeoCoordinates",
			latitude: -8.7077666,
			longitude: 115.2173201,
		},
		contactPoint: [
			{
				"@type": "ContactPoint",
				telephone: siteConfig.phoneTel || undefined,
				email: siteConfig.email || undefined,
				contactType: "admissions",
				availableLanguage: ["Indonesian", "English"],
			},
		],
		areaServed: ["Indonesia", "Greece", "Turkey", "Cyprus", "Canada"],
	});
}

export function buildBreadcrumbJsonLd(
	origin: string,
	items: Array<{ name: string; path?: string }>,
): JsonLdGraph | null {
	if (items.length === 0) return null;
	return cleanGraph({
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: items.map((item, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name: item.name,
			...(item.path ? { item: `${origin}${item.path}` } : {}),
		})),
	});
}

export function buildCourseJsonLd(params: {
	origin: string;
	url: string;
	locale: AppLocale;
	name: string;
	description?: string | null;
	image?: string | null;
	duration?: string | null;
	learningMode?: string | null;
	certification?: string | null;
	institutionName: string;
}): JsonLdGraph {
	return cleanGraph({
		"@context": "https://schema.org",
		"@type": "Course",
		"@id": `${params.url}#course`,
		name: params.name,
		description: params.description || undefined,
		url: params.url,
		image: params.image || `${params.origin}${DEFAULT_OG_BANNER_PATH}`,
		inLanguage: params.locale === "en" ? "en" : "id",
		educationalCredentialAwarded: params.certification || undefined,
		provider: {
			"@type": "EducationalOrganization",
			"@id": `${params.origin}/#organization`,
			name: params.institutionName,
			url: params.origin,
		},
		hasCourseInstance:
			params.learningMode || params.duration
				? {
						"@type": "CourseInstance",
						courseMode: params.learningMode || "onsite",
						courseWorkload: params.duration || undefined,
					}
				: undefined,
	});
}

export function buildEventJsonLd(params: {
	origin: string;
	url: string;
	locale: AppLocale;
	name: string;
	description?: string | null;
	startDate: string;
	locationName?: string | null;
	fallbackAddress: string;
	image?: string | null;
	institutionName: string;
}): JsonLdGraph {
	const parsed = new Date(params.startDate);
	const isoStart = Number.isNaN(parsed.getTime())
		? params.startDate
		: parsed.toISOString();

	return cleanGraph({
		"@context": "https://schema.org",
		"@type": "Event",
		"@id": `${params.url}#event`,
		name: params.name,
		description: params.description || undefined,
		startDate: isoStart,
		url: params.url,
		inLanguage: params.locale === "en" ? "en" : "id",
		image: params.image || `${params.origin}${DEFAULT_OG_BANNER_PATH}`,
		eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
		eventStatus: "https://schema.org/EventScheduled",
		location: {
			"@type": "Place",
			name: params.locationName || params.institutionName,
			address: {
				"@type": "PostalAddress",
				streetAddress: params.fallbackAddress,
				addressLocality: "Denpasar",
				addressRegion: "Bali",
				addressCountry: "ID",
			},
		},
		organizer: {
			"@type": "EducationalOrganization",
			"@id": `${params.origin}/#organization`,
			name: params.institutionName,
			url: params.origin,
		},
	});
}

export function buildFaqPageJsonLd(
	faqs: Array<{ question?: string | null; answer?: unknown }>,
): JsonLdGraph | null {
	const mainEntity = faqs
		.map((faq) => {
			const question = faq.question?.trim();
			const answer = portableTextToPlainText(faq.answer);
			if (!question || !answer) return null;
			return {
				"@type": "Question",
				name: question,
				acceptedAnswer: {
					"@type": "Answer",
					text: answer,
				},
			};
		})
		.filter((item): item is NonNullable<typeof item> => item !== null);

	if (mainEntity.length === 0) return null;

	return {
		"@context": "https://schema.org",
		"@type": "FAQPage",
		mainEntity,
	};
}
