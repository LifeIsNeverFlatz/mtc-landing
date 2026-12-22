import type { ImageValue } from "emdash";

export const DEFAULT_IMAGE_PLACEHOLDER = "/images/placeholder.webp";
export const DEFAULT_IMAGE_PLACEHOLDER_WIDTH = 1200;
export const DEFAULT_IMAGE_PLACEHOLDER_HEIGHT = 800;

/**
 * Validate whether an EmDash image field actually resolves to a renderable asset.
 * Guards against null, undefined, or malformed objects lacking src, storageKey, or id.
 */
export function hasCmsImage(
	image: ImageValue | null | undefined,
): image is ImageValue {
	if (!image || typeof image !== "object") return false;
	if (typeof image.src === "string" && image.src.trim().length > 0) return true;
	const storageKey =
		typeof image.meta?.storageKey === "string"
			? image.meta.storageKey.trim()
			: "";
	if (storageKey.length > 0) return true;
	return typeof image.id === "string" && image.id.trim().length > 0;
}
