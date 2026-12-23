/**
 * Resolve the canonical public site origin for SEO metadata, canonical links,
 * hreflang alternates, OG/Twitter images, JSON-LD, sitemap, and RSS.
 *
 * Prefers runtime `EMDASH_SITE_URL` / `SITE_URL` and stored `SiteSettings.url`
 * over `requestUrl.origin` so reverse-proxied deployments (Cloudflare Tunnel,
 * Docker/Podman) never leak internal loopback origins like http://127.0.0.1:4321.
 */
export function resolvePublicOrigin(
	requestUrl: URL,
	settingsUrl?: string | null,
): string {
	const candidates = [
		typeof process !== "undefined" ? process.env?.EMDASH_SITE_URL : undefined,
		typeof process !== "undefined" ? process.env?.SITE_URL : undefined,
		settingsUrl ?? undefined,
		requestUrl.origin,
	];

	for (const raw of candidates) {
		if (!raw || typeof raw !== "string") continue;
		const trimmed = raw.trim();
		if (!trimmed) continue;
		try {
			const parsed = new URL(trimmed);
			if (parsed.protocol === "http:" || parsed.protocol === "https:") {
				return parsed.origin;
			}
		} catch {
			// Ignore invalid origin candidate and fall through to next
		}
	}

	return requestUrl.origin;
}
