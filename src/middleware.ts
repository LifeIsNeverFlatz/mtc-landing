import { defineMiddleware } from "astro:middleware";
import { sql, type Kysely } from "kysely";

const DEFAULT_LOCALE = "id";
const COLLECTION_SLUG_RE = /^[a-z][a-z0-9_]*$/;
const MEDIA_CLEANUP_COLLECTIONS = new Set(["posts", "events"]);

const ALLOWED_IMAGE_EXTENSIONS: Record<string, string> = {
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".png": "image/png",
	".webp": "image/webp",
};

const ALLOWED_IMAGE_MIMES = new Set<string>([
	"image/jpeg",
	"image/jpg",
	"image/png",
	"image/webp",
]);

const IMAGE_ONLY_ERROR_MESSAGE =
	"Hanya file gambar (JPG, JPEG, PNG, WEBP) yang diperbolehkan.";

interface EmDashLocalsRuntime {
	db?: Kysely<any>;
	handleContentGetForWrite?: (
		collection: string,
		idOrSlug: string,
		locale?: string,
		options?: { includeTrashed?: boolean },
	) => Promise<{
		success: boolean;
		data?: {
			item?: {
				id?: string;
				slug?: string | null;
				locale?: string | null;
				data?: Record<string, unknown>;
			};
		};
	}>;
	handleMediaDelete?: (
		id: string,
	) => Promise<{ success: boolean; error?: { code?: string; message?: string } }>;
}

function apiErrorResponse(code: string, message: string, status: number): Response {
	return Response.json(
		{
			success: false,
			error: { code, message },
		},
		{
			status,
			headers: { "Cache-Control": "private, no-store" },
		},
	);
}

function normalizeMime(mime: string | null | undefined): string {
	if (!mime) return "";
	return mime.split(";")[0]?.trim().toLowerCase() ?? "";
}

function getFileExtension(filename: string | null | undefined): string {
	if (!filename) return "";
	const base = filename.split(/[\\/]/).pop() ?? "";
	const dotIndex = base.lastIndexOf(".");
	if (dotIndex <= 0) return "";
	return base.slice(dotIndex).toLowerCase();
}

function isAllowedImageMetadata(
	filename: string | null | undefined,
	contentType: string | null | undefined,
): boolean {
	const ext = getFileExtension(filename);
	if (!ext || !(ext in ALLOWED_IMAGE_EXTENSIONS)) {
		return false;
	}
	const mime = normalizeMime(contentType);
	if (mime && mime !== "application/octet-stream" && !ALLOWED_IMAGE_MIMES.has(mime)) {
		return false;
	}
	return true;
}

function hasValidImageMagicBytes(bytes: Uint8Array): boolean {
	if (bytes.length < 12) return false;

	// JPEG: FF D8 FF
	if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
		return true;
	}

	// PNG: 89 50 4E 47 0D 0A 1A 0A
	if (
		bytes[0] === 0x89 &&
		bytes[1] === 0x50 &&
		bytes[2] === 0x4e &&
		bytes[3] === 0x47 &&
		bytes[4] === 0x0d &&
		bytes[5] === 0x0a &&
		bytes[6] === 0x1a &&
		bytes[7] === 0x0a
	) {
		return true;
	}

	// GIF: GIF87a or GIF89a
	if (
		bytes[0] === 0x47 &&
		bytes[1] === 0x49 &&
		bytes[2] === 0x46 &&
		bytes[3] === 0x38 &&
		(bytes[4] === 0x37 || bytes[4] === 0x39) &&
		bytes[5] === 0x61
	) {
		return true;
	}

	// WEBP: RIFF....WEBP
	if (
		bytes[0] === 0x52 &&
		bytes[1] === 0x49 &&
		bytes[2] === 0x46 &&
		bytes[3] === 0x46 &&
		bytes[8] === 0x57 &&
		bytes[9] === 0x45 &&
		bytes[10] === 0x42 &&
		bytes[11] === 0x50
	) {
		return true;
	}

	// AVIF / ISO BMFF: ....ftyp(avif|avis|mif1|msf1)
	if (
		bytes[4] === 0x66 &&
		bytes[5] === 0x74 &&
		bytes[6] === 0x79 &&
		bytes[7] === 0x70
	) {
		const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
		if (brand === "avif" || brand === "avis" || brand === "mif1" || brand === "msf1") {
			return true;
		}
	}

	return false;
}

async function validateMultipartImageUpload(request: Request): Promise<Response | null> {
	const contentType = normalizeMime(request.headers.get("content-type"));
	if (!contentType.startsWith("multipart/form-data")) {
		return null;
	}

	let formData: FormData;
	try {
		formData = await request.clone().formData();
	} catch {
		return null;
	}

	const fileEntry = formData.get("file");
	if (!(fileEntry instanceof File)) {
		return null;
	}

	if (!isAllowedImageMetadata(fileEntry.name, fileEntry.type)) {
		return apiErrorResponse("INVALID_TYPE", IMAGE_ONLY_ERROR_MESSAGE, 400);
	}

	try {
		const headerBytes = new Uint8Array(await fileEntry.slice(0, 16).arrayBuffer());
		if (!hasValidImageMagicBytes(headerBytes)) {
			return apiErrorResponse("INVALID_TYPE", IMAGE_ONLY_ERROR_MESSAGE, 400);
		}
	} catch {
		return apiErrorResponse("INVALID_TYPE", IMAGE_ONLY_ERROR_MESSAGE, 400);
	}

	return null;
}

async function validateSignedUrlImageUpload(request: Request): Promise<Response | null> {
	let body: unknown;
	try {
		body = await request.clone().json();
	} catch {
		return null;
	}

	if (!body || typeof body !== "object") return null;
	const record = body as Record<string, unknown>;
	const filename = typeof record.filename === "string" ? record.filename : "";
	const contentType = typeof record.contentType === "string" ? record.contentType : "";

	if (!isAllowedImageMetadata(filename, contentType)) {
		return apiErrorResponse("INVALID_TYPE", IMAGE_ONLY_ERROR_MESSAGE, 400);
	}

	return null;
}

async function isRegisteredCollection(db: Kysely<any>, collection: string): Promise<boolean> {
	if (!COLLECTION_SLUG_RE.test(collection)) return false;
	const res = await sql<{ slug: string }>`
		SELECT slug FROM _emdash_collections WHERE slug = ${collection} LIMIT 1
	`.execute(db);
	return res.rows.length > 0;
}

function escapeRegExp(value: string): string {
	return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function resolveUniqueSlug(
	db: Kysely<any>,
	collection: string,
	rawSlug: string,
	locale: string,
): Promise<string> {
	const tableName = `ec_${collection}`;
	const baseSlug = rawSlug.trim();
	const normalizedLocale = locale.toLowerCase();

	const existingExact = await sql<{ id: string }>`
		SELECT id FROM ${sql.ref(tableName)}
		WHERE slug = ${baseSlug} AND lower(locale) = ${normalizedLocale}
		LIMIT 1
	`.execute(db);

	if (existingExact.rows.length === 0) {
		return baseSlug;
	}

	const prefix = `${baseSlug}-`;
	const candidates = await sql<{ slug: string }>`
		SELECT slug FROM ${sql.ref(tableName)}
		WHERE (slug = ${baseSlug} OR substr(slug, 1, length(${prefix})) = ${prefix})
		AND lower(locale) = ${normalizedLocale}
	`.execute(db);

	const suffixPattern = new RegExp(`^${escapeRegExp(baseSlug)}-(\\d+)$`);
	let maxSuffix = 1;
	for (const row of candidates.rows) {
		const match = suffixPattern.exec(row.slug);
		if (match) {
			const n = Number.parseInt(match[1], 10);
			if (Number.isFinite(n) && n > maxSuffix) {
				maxSuffix = n;
			}
		}
	}

	return `${baseSlug}-${maxSuffix + 1}`;
}

async function findSlugConflict(
	db: Kysely<any>,
	collection: string,
	slug: string,
	locale: string,
	excludeId: string,
): Promise<{ id: string; deletedAt: string | null } | null> {
	const tableName = `ec_${collection}`;
	const normalizedLocale = locale.toLowerCase();

	const result = await sql<{ id: string; deleted_at: string | null }>`
		SELECT id, deleted_at FROM ${sql.ref(tableName)}
		WHERE slug = ${slug}
		AND lower(locale) = ${normalizedLocale}
		AND id <> ${excludeId}
		LIMIT 1
	`.execute(db);

	const row = result.rows[0];
	if (!row) return null;
	return { id: row.id, deletedAt: row.deleted_at ?? null };
}

function collectMediaIdsFromUnknown(value: unknown, bucket: Set<string>): void {
	if (!value) return;
	if (Array.isArray(value)) {
		for (const item of value) {
			collectMediaIdsFromUnknown(item, bucket);
		}
		return;
	}
	if (typeof value === "object") {
		const record = value as Record<string, unknown>;
		if (
			typeof record.id === "string" &&
			record.id.length > 0 &&
			(typeof record.provider === "string" ||
				typeof record.mimeType === "string" ||
				typeof record.storageKey === "string")
		) {
			bucket.add(record.id);
		}
		if (typeof record.mediaId === "string" && record.mediaId.length > 0) {
			bucket.add(record.mediaId);
		}
		for (const child of Object.values(record)) {
			collectMediaIdsFromUnknown(child, bucket);
		}
	}
}

async function collectEntryMediaIds(
	db: Kysely<any>,
	collection: string,
	entryId: string,
	entryData?: Record<string, unknown>,
): Promise<string[]> {
	const mediaIds = new Set<string>();
	const sourcePrefix = `content:${collection}:${entryId}:`;

	const usageRows = await sql<{ media_id: string | null }>`
		SELECT DISTINCT media_id FROM _emdash_media_usage
		WHERE media_id IS NOT NULL
		AND substr(source_key, 1, length(${sourcePrefix})) = ${sourcePrefix}
	`.execute(db);

	for (const row of usageRows.rows) {
		if (row.media_id) {
			mediaIds.add(row.media_id);
		}
	}

	if (entryData) {
		collectMediaIdsFromUnknown(entryData, mediaIds);
	}

	return [...mediaIds];
}

async function deleteOrphanMedia(
	emdash: EmDashLocalsRuntime,
	candidateMediaIds: string[],
): Promise<void> {
	if (!emdash.db || !emdash.handleMediaDelete || candidateMediaIds.length === 0) {
		return;
	}

	for (const mediaId of candidateMediaIds) {
		try {
			const remaining = await sql<{ total: number }>`
				SELECT COUNT(*) AS total FROM _emdash_media_usage
				WHERE media_id = ${mediaId}
			`.execute(emdash.db);

			const count = Number(remaining.rows[0]?.total ?? 0);
			if (count === 0) {
				await emdash.handleMediaDelete(mediaId);
			}
		} catch (error) {
			console.error(`[media-cleanup] Failed to delete orphan media ${mediaId}:`, error);
		}
	}
}

export const onRequest = defineMiddleware(async (context, next) => {
	const { request, url } = context;
	const { pathname } = url;

	if (!pathname.startsWith("/_emdash/api/")) {
		return next();
	}

	const emdash = (context.locals as { emdash?: EmDashLocalsRuntime }).emdash;

	// 1. Enforce image-only uploads across direct upload, signed upload-url, and media replace endpoints
	if (request.method === "POST") {
		if (
			pathname === "/_emdash/api/media" ||
			/^\/_emdash\/api\/media\/[^/]+\/replace$/.test(pathname)
		) {
			const rejected = await validateMultipartImageUpload(request);
			if (rejected) return rejected;
		} else if (pathname === "/_emdash/api/media/upload-url") {
			const rejected = await validateSignedUrlImageUpload(request);
			if (rejected) return rejected;
		}
	}

	// 2. Duplicate slug protection (Create -> auto-differentiate; Edit/Draft -> reject with 409)
	if (emdash?.db && pathname.startsWith("/_emdash/api/content/")) {
		const createMatch =
			request.method === "POST"
				? /^\/_emdash\/api\/content\/([^/]+)$/.exec(pathname)
				: null;

		if (createMatch) {
			const collection = decodeURIComponent(createMatch[1]);
			if (await isRegisteredCollection(emdash.db, collection)) {
				let rawBody: unknown;
				try {
					rawBody = await request.clone().json();
				} catch {
					rawBody = null;
				}

				if (rawBody && typeof rawBody === "object") {
					const payload = rawBody as Record<string, unknown>;
					const rawSlug = typeof payload.slug === "string" ? payload.slug.trim() : "";
					if (rawSlug.length > 0) {
						const locale =
							typeof payload.locale === "string" && payload.locale.trim().length > 0
								? payload.locale.trim()
								: DEFAULT_LOCALE;
						const uniqueSlug = await resolveUniqueSlug(
							emdash.db,
							collection,
							rawSlug,
							locale,
						);
						if (uniqueSlug !== rawSlug) {
							const headers = new Headers(request.headers);
							headers.delete("content-length");
							const rewrittenRequest = new Request(request.url, {
								method: request.method,
								headers,
								body: JSON.stringify({
									...payload,
									slug: uniqueSlug,
								}),
							});
							return next(rewrittenRequest);
						}
					}
				}
			}
		}

		const updateMatch =
			request.method === "PUT"
				? /^\/_emdash\/api\/content\/([^/]+)\/([^/]+)$/.exec(pathname)
				: null;

		if (updateMatch && emdash.handleContentGetForWrite) {
			const collection = decodeURIComponent(updateMatch[1]);
			const idOrSlug = decodeURIComponent(updateMatch[2]);
			if (await isRegisteredCollection(emdash.db, collection)) {
				let rawBody: unknown;
				try {
					rawBody = await request.clone().json();
				} catch {
					rawBody = null;
				}

				if (rawBody && typeof rawBody === "object") {
					const payload = rawBody as Record<string, unknown>;
					const nextSlug = typeof payload.slug === "string" ? payload.slug.trim() : "";
					if (nextSlug.length > 0) {
						const queryLocale = url.searchParams.get("locale") || undefined;
						const existing = await emdash.handleContentGetForWrite(
							collection,
							idOrSlug,
							queryLocale,
						);
						if (existing.success && existing.data?.item?.id) {
							const currentId = existing.data.item.id;
							const effectiveLocale =
								existing.data.item.locale || queryLocale || DEFAULT_LOCALE;
							const conflict = await findSlugConflict(
								emdash.db,
								collection,
								nextSlug,
								effectiveLocale,
								currentId,
							);
							if (conflict) {
								const message = conflict.deletedAt
									? `Slug "${nextSlug}" masih digunakan oleh entry di Trash pada koleksi "${collection}". Kosongkan Trash atau gunakan slug lain.`
									: `Slug "${nextSlug}" sudah digunakan oleh entry lain pada koleksi "${collection}". Gunakan slug lain.`;
								return apiErrorResponse("SLUG_CONFLICT", message, 409);
							}
						}
					}
				}
			}
		}

		// 3. Auto-cleanup orphan media on permanent delete of posts or events
		const permanentDeleteMatch =
			request.method === "DELETE"
				? /^\/_emdash\/api\/content\/([^/]+)\/([^/]+)\/permanent$/.exec(pathname)
				: null;

		if (permanentDeleteMatch && emdash.handleContentGetForWrite) {
			const collection = decodeURIComponent(permanentDeleteMatch[1]);
			const idOrSlug = decodeURIComponent(permanentDeleteMatch[2]);
			if (MEDIA_CLEANUP_COLLECTIONS.has(collection)) {
				const queryLocale = url.searchParams.get("locale") || undefined;
				const existing = await emdash.handleContentGetForWrite(
					collection,
					idOrSlug,
					queryLocale,
					{ includeTrashed: true },
				);

				const candidateMediaIds =
					existing.success && existing.data?.item?.id
						? await collectEntryMediaIds(
								emdash.db,
								collection,
								existing.data.item.id,
								existing.data.item.data,
							)
						: [];

				const response = await next();
				if (response.ok && candidateMediaIds.length > 0) {
					await deleteOrphanMedia(emdash, candidateMediaIds);
				}
				return response;
			}
		}
	}

	return next();
});
