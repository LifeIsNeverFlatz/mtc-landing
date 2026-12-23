const CROCKFORD_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const ULID_MEDIA_KEY_PATTERN = /^[0-9A-HJKMNP-TV-Z]{26}(?:[._-]|$)/;
export const DEFAULT_ROOT_PREFIX = "assets";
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
 * to a deterministic dated storage key in WITA (`assets/YYYY/MM/DD/<key>`).
 *
 * Non-media or already-prefixed keys (e.g. `backups/...`, `transfers/...`,
 * `assets/...`) are returned unchanged.
 */
export function toDatedMediaKey(key, rootPrefix = DEFAULT_ROOT_PREFIX) {
	if (!key || key.includes("/")) return key;
	if (!ULID_MEDIA_KEY_PATTERN.test(key)) return key;

	const timestampMs = decodeUlidTimestampMs(key.slice(0, 10));
	if (timestampMs === null) return key;

	const witaDate = new Date(timestampMs + WITA_OFFSET_MS);
	const year = String(witaDate.getUTCFullYear());
	const month = String(witaDate.getUTCMonth() + 1).padStart(2, "0");
	const day = String(witaDate.getUTCDate()).padStart(2, "0");
	const normalizedRoot = rootPrefix.replace(/^\/+|\/+$/g, "");

	return normalizedRoot
		? `${normalizedRoot}/${year}/${month}/${day}/${key}`
		: `${year}/${month}/${day}/${key}`;
}
