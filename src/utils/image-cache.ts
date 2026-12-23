/**
 * Bounded in-memory LRU + singleflight cache for Astro/EmDash `/_image`
 * transform responses on Node.js deployments.
 *
 * EmDash skips route-caching `/_image` when using Astro's memory cache provider
 * and emits `Cache-Control: public, max-age=0, must-revalidate`, which would
 * otherwise re-download from local disk/S3 and re-run Sharp (limited to 2
 * concurrent slots) on every uncached hit. This cache eliminates repeated
 * storage/CPU work across requests while keeping memory strictly bounded and
 * invalidating automatically when media is replaced or deleted.
 */

const MAX_CACHE_BYTES = 64 * 1024 * 1024; // 64 MiB cap
const MAX_CACHE_ENTRIES = 400;
const MAX_SINGLE_ITEM_BYTES = 2 * 1024 * 1024; // Don't cache >2 MiB items
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export const IMAGE_TRANSFORM_CACHE_CONTROL =
	"public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400";

export const DIRECT_MEDIA_CACHE_CONTROL =
	"public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400";

const CACHEABLE_RASTER_TYPES = new Set([
	"image/webp",
	"image/avif",
	"image/jpeg",
	"image/png",
	"image/gif",
]);

const TRANSFORM_KEY_PARAMS = [
	"href",
	"w",
	"h",
	"q",
	"f",
	"fit",
	"position",
	"background",
] as const;

interface CachedImageEntry {
	body: Uint8Array;
	contentType: string;
	etag: string | null;
	lastModified: string | null;
	storedAt: number;
}

interface ImageCacheState {
	entries: Map<string, CachedImageEntry>;
	inFlight: Map<string, Promise<CachedImageEntry | null>>;
	totalBytes: number;
}

const GLOBAL_CACHE_KEY = Symbol.for("mtc:transformed-image-cache");

function getState(): ImageCacheState {
	const g = globalThis as Record<symbol, ImageCacheState | undefined>;
	if (!g[GLOBAL_CACHE_KEY]) {
		g[GLOBAL_CACHE_KEY] = {
			entries: new Map(),
			inFlight: new Map(),
			totalBytes: 0,
		};
	}
	return g[GLOBAL_CACHE_KEY];
}

export function buildImageCacheKey(url: URL): string | null {
	const href = url.searchParams.get("href");
	if (!href) return null;

	const canonical = new URLSearchParams();
	for (const param of TRANSFORM_KEY_PARAMS) {
		const value = url.searchParams.get(param);
		if (value !== null) canonical.set(param, value);
	}
	return canonical.toString();
}

function getCachedEntry(key: string): CachedImageEntry | null {
	const state = getState();
	const entry = state.entries.get(key);
	if (!entry) return null;

	if (Date.now() - entry.storedAt > CACHE_TTL_MS) {
		state.entries.delete(key);
		state.totalBytes -= entry.body.byteLength;
		return null;
	}

	// Refresh LRU position
	state.entries.delete(key);
	state.entries.set(key, entry);
	return entry;
}

function storeEntry(key: string, entry: CachedImageEntry): void {
	if (entry.body.byteLength > MAX_SINGLE_ITEM_BYTES) return;
	const state = getState();

	const existing = state.entries.get(key);
	if (existing) {
		state.totalBytes -= existing.body.byteLength;
		state.entries.delete(key);
	}

	while (
		state.entries.size >= MAX_CACHE_ENTRIES ||
		state.totalBytes + entry.body.byteLength > MAX_CACHE_BYTES
	) {
		const oldestKey = state.entries.keys().next().value;
		if (!oldestKey) break;
		const oldest = state.entries.get(oldestKey);
		state.entries.delete(oldestKey);
		if (oldest) state.totalBytes -= oldest.body.byteLength;
	}

	state.entries.set(key, entry);
	state.totalBytes += entry.body.byteLength;
}

export function clearTransformedImageCache(): void {
	const state = getState();
	state.entries.clear();
	state.totalBytes = 0;
}

function matchesEtag(request: Request, etag: string | null): boolean {
	if (!etag) return false;
	const ifNoneMatch = request.headers.get("if-none-match");
	if (!ifNoneMatch) return false;
	if (ifNoneMatch.trim() === "*") return true;
	const normalize = (value: string) => value.trim().replace(/^W\//, "");
	const target = normalize(etag);
	return ifNoneMatch.split(",").some((part) => normalize(part) === target);
}

function buildCachedResponse(
	request: Request,
	entry: CachedImageEntry,
	cacheStatus: "HIT" | "MISS",
): Response {
	const headers = new Headers({
		"Content-Type": entry.contentType,
		"Cache-Control": IMAGE_TRANSFORM_CACHE_CONTROL,
		"X-Content-Type-Options": "nosniff",
		"X-Image-Cache": cacheStatus,
	});
	if (entry.etag) headers.set("ETag", entry.etag);
	if (entry.lastModified) headers.set("Last-Modified", entry.lastModified);

	if (matchesEtag(request, entry.etag)) {
		return new Response(null, { status: 304, headers });
	}

	headers.set("Content-Length", String(entry.body.byteLength));
	if (request.method === "HEAD") {
		return new Response(null, { status: 200, headers });
	}

	return new Response(new Uint8Array(entry.body), { status: 200, headers });
}

export async function handleCachedImageTransform(
	request: Request,
	url: URL,
	next: () => Promise<Response>,
): Promise<Response> {
	if (request.method !== "GET" && request.method !== "HEAD") {
		return next();
	}

	const key = buildImageCacheKey(url);
	if (!key) {
		return next();
	}

	const cached = getCachedEntry(key);
	if (cached) {
		return buildCachedResponse(request, cached, "HIT");
	}

	const state = getState();
	const pending = state.inFlight.get(key);
	if (pending) {
		const shared = await pending;
		if (shared) {
			return buildCachedResponse(request, shared, "HIT");
		}
		return next();
	}

	// Only run singleflight for GET requests (HEAD may have empty body)
	if (request.method === "HEAD") {
		const response = await next();
		if (response.status === 200) {
			const headers = new Headers(response.headers);
			headers.set("Cache-Control", IMAGE_TRANSFORM_CACHE_CONTROL);
			return new Response(null, { status: 200, headers });
		}
		return response;
	}

	let resolveFlight!: (entry: CachedImageEntry | null) => void;
	const flightPromise = new Promise<CachedImageEntry | null>((resolve) => {
		resolveFlight = resolve;
	});
	state.inFlight.set(key, flightPromise);

	try {
		const response = await next();
		const contentType = (response.headers.get("content-type") ?? "")
			.split(";")[0]
			?.trim()
			.toLowerCase();

		if (
			response.status !== 200 ||
			!contentType ||
			!CACHEABLE_RASTER_TYPES.has(contentType)
		) {
			resolveFlight(null);
			return response;
		}

		const body = new Uint8Array(await response.arrayBuffer());
		const entry: CachedImageEntry = {
			body,
			contentType,
			etag: response.headers.get("etag"),
			lastModified: response.headers.get("last-modified"),
			storedAt: Date.now(),
		};

		storeEntry(key, entry);
		resolveFlight(entry);
		return buildCachedResponse(request, entry, "MISS");
	} catch (error) {
		resolveFlight(null);
		throw error;
	} finally {
		state.inFlight.delete(key);
	}
}
