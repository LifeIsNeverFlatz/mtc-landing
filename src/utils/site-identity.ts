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
	"Kuliah Singkat, Cepat Kerja — Sekolah Vokasi Perhotelan & Spa Berstandar Internasional di Bali.";
const DEFAULT_SITE_LOGO: MediaReference = {
	mediaId: "",
	url: "https://mtcinternasional.com/wp-content/uploads/2024/05/Untitled-design-15.png",
	alt: "MTC Internasional",
};

export function resolveBlogSiteIdentity(settings?: BlogSiteIdentitySettings) {
	return {
		siteTitle: settings?.title ?? DEFAULT_SITE_TITLE,
		siteTagline: settings?.tagline ?? DEFAULT_SITE_TAGLINE,
		siteLogo: settings?.logo?.url ? settings.logo : DEFAULT_SITE_LOGO,
	};
}
