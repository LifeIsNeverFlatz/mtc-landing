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
	"Innovating Knowledge and Skills for a Global Dream Career";

export const DEFAULT_BRAND_EMBLEM_PATH = "/images/branding/mtc-logo.webp";
export const LEGACY_BRAND_LOGO_PATH = "/images/branding/mtc-internasional.png";

export const DEFAULT_OG_BANNER_PATH = "/images/branding/mtc-banner.jpg";
export const DEFAULT_OG_BANNER_WIDTH = 1200;
export const DEFAULT_OG_BANNER_HEIGHT = 630;
export const DEFAULT_OG_BANNER_ALT =
	"MTC Internasional — Pelatihan Vokasi & Karier Internasional";

export const DEFAULT_SITE_LOGO: MediaReference = {
	mediaId: "",
	url: DEFAULT_BRAND_EMBLEM_PATH,
	alt: "MTC Internasional",
};

export function isDefaultSiteLogo(url?: string | null): boolean {
	if (!url) return true;
	return url === DEFAULT_BRAND_EMBLEM_PATH || url === LEGACY_BRAND_LOGO_PATH;
}

export function resolveBlogSiteIdentity(settings?: BlogSiteIdentitySettings) {
	// Existing installations may still have the original WordPress logo or legacy raster PNG in settings.
	const logo = settings?.logo;
	const legacyLogo = /^https?:\/\/(?:www\.)?mtcinternasional\.com\/wp-content\/uploads\/2024\/05\/Untitled-design-15\.png(?:[?#]|$)/i;
	const useDefault = !logo?.url || legacyLogo.test(logo.url) || isDefaultSiteLogo(logo.url);
	return {
		siteTitle: settings?.title ?? DEFAULT_SITE_TITLE,
		siteTagline: settings?.tagline ?? DEFAULT_SITE_TAGLINE,
		siteLogo: useDefault ? DEFAULT_SITE_LOGO : logo,
	};
}
