import { createStorage as createBaseS3Storage } from "emdash/storage/s3";

const CROCKFORD_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const ULID_MEDIA_KEY_PATTERN = /^[0-9A-HJKMNP-TV-Z]{26}(?:[._-]|$)/;
const DEFAULT_ROOT_PREFIX = "assets";
// WITA (Asia/Makassar, Bali) is fixed UTC+8 with no daylight saving transitions.
const WITA_OFFSET_MS = 8 * 60 * 60 * 1000;

/**
 * Decode the 48-bit millisecond Unix timestamp from the first 10 characters of a ULID.
 * Zero-dependency implementation of the ULID specification.
 */
function decodeUlidTimestampMs(ulidPrefix) {
	if (ulidPrefix.length < 10) return null;
	let timestamp = 0;
	for (let i = 0; i < 10; i++) {
		const value = CROCKFORD_ALPHABET.indexOf(ulidPrefix[i]);
		if (value === -1) return null;
		timestamp = timestamp * 32 + value;
	}
	return timestamp;
}

/**
 * Map a flat EmDash ULID media key (e.g. `01M9HV6FSCQSGZWDNTRYMBN34W.png`)
 * to a deterministic dated S3 object key in WITA (`assets/YYYY/MM/DD/<key>`).
 *
 * Non-media or already-prefixed keys (e.g. `backups/...`, `transfers/...`,
 * `assets/...`) are returned unchanged.
 */
export function toDatedS3Key(key, rootPrefix = DEFAULT_ROOT_PREFIX) {
	if (!key || key.includes("/")) return key;
	if (!ULID_MEDIA_KEY_PATTERN.test(key)) return key;

	const timestampMs = decodeUlidTimestampMs(key.slice(0, 10));
	if (timestampMs === null) return key;

	const witaDate = new Date(timestampMs + WITA_OFFSET_MS);
	const year = String(witaDate.getUTCFullYear());
	const month = String(witaDate.getUTCMonth() + 1).padStart(2, "0");
	const day = String(witaDate.getUTCDate()).padStart(2, "0");
	const normalizedRoot = rootPrefix.replace(/^\/+|\/+$/g, "");

	return normalizedRoot ? `${normalizedRoot}/${year}/${month}/${day}/${key}` : `${year}/${month}/${day}/${key}`;
}

/**
 * Custom EmDash S3 storage adapter that organizes uploaded media keys into
 * `assets/YYYY/MM/DD/<key>` folders in S3 while keeping EmDash's internal DB
 * `storage_key` flat and compatible with `/_image` and `SAFE_STORAGE_KEY`.
 */
export function createStorage(config = {}) {
	const rootPrefix =
		typeof config.prefix === "string" && config.prefix.trim()
			? config.prefix.trim()
			: DEFAULT_ROOT_PREFIX;

	const { prefix: _ignoredPrefix, ...s3Config } = config;
	if (
		!s3Config.bucket &&
		typeof process !== "undefined" &&
		process.env &&
		!process.env.S3_BUCKET &&
		process.env.S3_BUCKET_NAME
	) {
		s3Config.bucket = process.env.S3_BUCKET_NAME;
	}

	const inner = createBaseS3Storage(s3Config);

	const resolvePublicUrl = (key) => {
		const hasCustomPublicUrl = Boolean(
			s3Config.publicUrl ||
				(typeof process !== "undefined" && process.env && process.env.S3_PUBLIC_URL),
		);
		if (hasCustomPublicUrl) {
			return inner.getPublicUrl(toDatedS3Key(key, rootPrefix));
		}
		// Keep internal EmDash media route flat so SAFE_STORAGE_KEY and /_image stay valid.
		return `/_emdash/api/media/file/${key}`;
	};

	return {
		async upload(options) {
			const datedKey = toDatedS3Key(options.key, rootPrefix);
			const result = await inner.upload({
				...options,
				key: datedKey,
			});
			return {
				...result,
				key: options.key,
				url: resolvePublicUrl(options.key),
			};
		},

		download(key, options) {
			return inner.download(toDatedS3Key(key, rootPrefix), options);
		},

		copy(options) {
			return inner.copy({
				...options,
				sourceKey: toDatedS3Key(options.sourceKey, rootPrefix),
				key: toDatedS3Key(options.key, rootPrefix),
			});
		},

		delete(key) {
			return inner.delete(toDatedS3Key(key, rootPrefix));
		},

		exists(key) {
			return inner.exists(toDatedS3Key(key, rootPrefix));
		},

		list(options) {
			return inner.list(options);
		},

		getSignedUploadUrl(options) {
			return inner.getSignedUploadUrl({
				...options,
				key: toDatedS3Key(options.key, rootPrefix),
			});
		},

		getPublicUrl(key) {
			return resolvePublicUrl(key);
		},

		getClientUploadOrigin() {
			const rawEndpoint =
				(typeof s3Config.endpoint === "string" && s3Config.endpoint) ||
				(typeof process !== "undefined" && process.env ? process.env.S3_ENDPOINT : undefined);
			if (!rawEndpoint) return undefined;
			try {
				return new URL(rawEndpoint).origin;
			} catch {
				return undefined;
			}
		},
	};
}
