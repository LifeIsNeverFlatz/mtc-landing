import type { ImageValue } from "emdash";
import type { SiteConfig } from "@emdash-env";

export interface SiteStatItem {
	value: string;
	label: string;
	footnote?: string | null;
}

export type CmsButtonColor =
	| "brand"
	| "dark"
	| "outline"
	| "outline-light"
	| "link";

export type CmsButtonIcon = "arrow" | "none" | "whatsapp" | "external";

export interface CmsButtonItem {
	label: string;
	to: string;
	color?: CmsButtonColor | null;
	icon?: CmsButtonIcon | null;
	new_tab?: boolean | null;
}

export function resolveCmsButtonHref(
	to: string,
	options: {
		registrationUrl?: string | null;
		whatsappNumber?: string | null;
		whatsappMessage?: string;
	} = {},
): string {
	const raw = (to ?? "").trim();
	const lower = raw.toLowerCase();
	if (lower === "whatsapp" || lower === "wa") {
		return buildWhatsappHref(options.whatsappNumber, options.whatsappMessage);
	}
	if (lower === "register" || lower === "daftar") {
		return options.registrationUrl || "/contact-us";
	}
	return raw || "#";
}

export interface SiteConfigData {
	institutionName: string;
	foundedDate?: string;
	ceoName?: string;
	ceoTitle?: string;
	ceoPhoto?: ImageValue | null;
	address: string;
	phoneDisplay: string;
	phoneTel: string;
	whatsappNumber: string;
	whatsappDefaultMessage: string;
	email: string;
	officeHours: string;
	registrationUrl: string;
	registrationCtaLabel: string;
	mapsEmbedUrl: string;
	mapsDirectionsUrl: string;
	copyrightText: string;
	stats: SiteStatItem[];
}

export const DEFAULT_SITE_CONFIG_DATA: SiteConfigData = {
	institutionName: "LPK Mitra Training Center Internasional",
	foundedDate: "15 September 2023",
	ceoName: "I Putu Miasta",
	ceoTitle: "CEO MTC Internasional",
	ceoPhoto: null,
	address:
		"Jl. Pulau Moyo Gg. Taman Suci, Pedungan, Denpasar Selatan, Kota Denpasar, Bali 80222",
	phoneDisplay: "0823-4249-6889",
	phoneTel: "+6282342496889",
	whatsappNumber: "6282342496889",
	whatsappDefaultMessage:
		"Halo MTC Internasional, saya ingin berkonsultasi mengenai program pelatihan vokasi dan pendaftaran.",
	email: "info@mtcinternasional.com",
	officeHours: "Senin – Jumat, 08:00 – 17:00 WITA · Sabtu, 08:00 – 14:00 WITA",
	registrationUrl: "https://forms.gle/J7xnLrJRk5d6ZJRD9",
	registrationCtaLabel: "Daftar Online",
	mapsEmbedUrl:
		"https://maps.google.com/maps?q=MTC%20INTERNASIONAL%20Denpasar&t=m&z=14&output=embed",
	mapsDirectionsUrl: "https://maps.google.com/?q=MTC+INTERNASIONAL+Denpasar",
	copyrightText: "MTC Internasional. All Rights Reserved.",
	stats: [
		{
			value: "250+",
			label: "Alumni Terlatih",
			footnote: "Alumni terlatih untuk industri perhotelan & perkebunan global",
		},
		{
			value: "4 Program",
			label: "Pelatihan Vokasi",
			footnote: "F&B Production, F&B Service, Housekeeping & Perkebunan",
		},
		{
			value: "4 Negara",
			label: "Peluang Karir Global",
			footnote: "Membuka peluang kerja ke Greece, Turki, Cyprus & Kanada",
		},
		{
			value: "100% Resmi",
			label: "NIB: 1408230021705",
			footnote: "Sertifikat Standar: 14082300217050002",
		},
	],
};

export function resolveSiteConfig(
	rawConfig?: Partial<SiteConfig> | null,
): SiteConfigData {
	return {
		institutionName:
			rawConfig?.institution_name || DEFAULT_SITE_CONFIG_DATA.institutionName,
		foundedDate:
			rawConfig?.founded_date || DEFAULT_SITE_CONFIG_DATA.foundedDate,
		ceoName: rawConfig?.ceo_name || DEFAULT_SITE_CONFIG_DATA.ceoName,
		ceoTitle: rawConfig?.ceo_title || DEFAULT_SITE_CONFIG_DATA.ceoTitle,
		ceoPhoto: rawConfig?.ceo_photo ?? DEFAULT_SITE_CONFIG_DATA.ceoPhoto,
		address: rawConfig?.address || DEFAULT_SITE_CONFIG_DATA.address,
		phoneDisplay:
			rawConfig?.phone_display || DEFAULT_SITE_CONFIG_DATA.phoneDisplay,
		phoneTel: rawConfig?.phone_tel || DEFAULT_SITE_CONFIG_DATA.phoneTel,
		whatsappNumber:
			rawConfig?.whatsapp_number || DEFAULT_SITE_CONFIG_DATA.whatsappNumber,
		whatsappDefaultMessage:
			rawConfig?.whatsapp_default_message ||
			DEFAULT_SITE_CONFIG_DATA.whatsappDefaultMessage,
		email: rawConfig?.email || DEFAULT_SITE_CONFIG_DATA.email,
		officeHours:
			rawConfig?.office_hours || DEFAULT_SITE_CONFIG_DATA.officeHours,
		registrationUrl:
			rawConfig?.registration_url || DEFAULT_SITE_CONFIG_DATA.registrationUrl,
		registrationCtaLabel:
			rawConfig?.registration_cta_label ||
			DEFAULT_SITE_CONFIG_DATA.registrationCtaLabel,
		mapsEmbedUrl:
			rawConfig?.maps_embed_url || DEFAULT_SITE_CONFIG_DATA.mapsEmbedUrl,
		mapsDirectionsUrl:
			rawConfig?.maps_directions_url ||
			DEFAULT_SITE_CONFIG_DATA.mapsDirectionsUrl,
		copyrightText:
			rawConfig?.copyright_text || DEFAULT_SITE_CONFIG_DATA.copyrightText,
		stats:
			rawConfig?.stats && rawConfig.stats.length > 0
				? rawConfig.stats
				: DEFAULT_SITE_CONFIG_DATA.stats,
	};
}

export function isExternalHref(href?: string | null): boolean {
	return Boolean(href && /^https?:\/\//i.test(href));
}

export function buildWhatsappHref(
	whatsappNumber?: string | null,
	presetMessage?: string | null,
): string {
	const digits = (whatsappNumber ?? "").replace(/\D/g, "");
	if (!digits) return "/contact-us";
	if (presetMessage) {
		return `https://wa.me/${digits}?text=${encodeURIComponent(presetMessage)}`;
	}
	return `https://wa.me/${digits}`;
}

export function getInitials(name: string, maxLetters = 2): string {
	return name
		.trim()
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, maxLetters)
		.map((part) => [...part][0]?.toUpperCase() ?? "")
		.join("");
}

export function formatEventDateParts(
	isoDate: string,
	locale: "id" | "en" = "id",
): {
	day: string;
	monthYear: string;
	fullDate: string;
	isoAttr: string;
} {
	const parsed = new Date(isoDate);
	if (Number.isNaN(parsed.getTime())) {
		return {
			day: "--",
			monthYear: isoDate,
			fullDate: isoDate,
			isoAttr: isoDate,
		};
	}

	const intlLocale = locale === "en" ? "en-US" : "id-ID";
	const timeZone = "Asia/Makassar";
	const day = new Intl.DateTimeFormat(intlLocale, {
		day: "2-digit",
		timeZone,
	}).format(parsed);
	const monthYear = new Intl.DateTimeFormat(intlLocale, {
		month: "short",
		year: "numeric",
		timeZone,
	}).format(parsed);
	const fullDate = new Intl.DateTimeFormat(intlLocale, {
		day: "numeric",
		month: "long",
		year: "numeric",
		timeZone,
	}).format(parsed);

	return {
		day,
		monthYear,
		fullDate,
		isoAttr: parsed.toISOString(),
	};
}
