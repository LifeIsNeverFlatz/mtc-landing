import { createStorage as createBaseS3Storage } from "emdash/storage/s3";
import { DEFAULT_ROOT_PREFIX, toDatedMediaKey } from "./dated-media-key.mjs";

export const toDatedS3Key = toDatedMediaKey;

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
