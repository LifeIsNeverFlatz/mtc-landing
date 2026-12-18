/** Resolved media reference from getSiteSettings() */
export interface MediaReference {
	mediaId: string;
	alt?: string;
	url?: string;
}

export interface BlogSiteIdentitySettings {
	title?: string;
	tagline?: string;
	logo?: MediaReference;
	favicon?: MediaReference;
}

const DEFAULT_SITE_TITLE = "MTC Internasional";
const DEFAULT_SITE_TAGLINE =
	"Kuliah Singkat, Cepat Kerja — Sekolah Vokasi Perhotelan & Kuliner Berstandar Internasional di Bali.";
export const DEFAULT_SITE_LOGO: MediaReference = {
	mediaId: "",
	url: "/images/branding/mtc-internasional.png",
	alt: "MTC Internasional",
};

export function resolveBlogSiteIdentity(settings?: BlogSiteIdentitySettings) {
	// Existing installations may still have the original WordPress logo in settings.
	const logo = settings?.logo;
	const legacyLogo = /^https?:\/\/(?:www\.)?mtcinternasional\.com\/wp-content\/uploads\/2024\/05\/Untitled-design-15\.png(?:[?#]|$)/i;
	return {
		siteTitle: settings?.title ?? DEFAULT_SITE_TITLE,
		siteTagline: settings?.tagline ?? DEFAULT_SITE_TAGLINE,
		siteLogo: logo?.url && !legacyLogo.test(logo.url) ? logo : DEFAULT_SITE_LOGO,
	};
}
