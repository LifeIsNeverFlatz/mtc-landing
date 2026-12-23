import { createStorage as createBaseLocalStorage } from "emdash/storage/local";
import { DEFAULT_ROOT_PREFIX, toDatedMediaKey } from "./dated-media-key.mjs";

export { toDatedMediaKey as toDatedLocalKey };

/**
 * Custom EmDash local storage adapter that organizes uploaded media keys into
 * `assets/YYYY/MM/DD/<key>` folders (matching the S3 layout in WITA) while
 * keeping EmDash's internal DB `storage_key` flat and compatible with `/_image`
 * and `SAFE_STORAGE_KEY`.
 *
 * Existing legacy flat files directly under `directory` remain readable and
 * deletable as a fallback until migrated or replaced.
 */
export function createStorage(config = {}) {
	const rootPrefix =
		typeof config.prefix === "string" && config.prefix.trim()
			? config.prefix.trim()
			: DEFAULT_ROOT_PREFIX;

	const { prefix: _ignoredPrefix, ...localConfig } = config;
	const inner = createBaseLocalStorage(localConfig);

	const resolveReadKey = async (key) => {
		const datedKey = toDatedMediaKey(key, rootPrefix);
		if (datedKey !== key && !(await inner.exists(datedKey)) && (await inner.exists(key))) {
			return key;
		}
		return datedKey;
	};

	return {
		async upload(options) {
			const datedKey = toDatedMediaKey(options.key, rootPrefix);
			const result = await inner.upload({
				...options,
				key: datedKey,
			});
			if (datedKey !== options.key) {
				await inner.delete(options.key);
			}
			return {
				...result,
				key: options.key,
				url: inner.getPublicUrl(options.key),
			};
		},

		async download(key, options) {
			const targetKey = await resolveReadKey(key);
			return inner.download(targetKey, options);
		},

		async delete(key) {
			const datedKey = toDatedMediaKey(key, rootPrefix);
			await inner.delete(datedKey);
			if (datedKey !== key) {
				await inner.delete(key);
			}
		},

		async exists(key) {
			const datedKey = toDatedMediaKey(key, rootPrefix);
			if (await inner.exists(datedKey)) return true;
			if (datedKey !== key) return inner.exists(key);
			return false;
		},

		list(options) {
			return inner.list(options);
		},

		getSignedUploadUrl(options) {
			return inner.getSignedUploadUrl(options);
		},

		getPublicUrl(key) {
			return inner.getPublicUrl(key);
		},
	};
}
