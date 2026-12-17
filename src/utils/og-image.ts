import type { ImageValue } from "emdash";

export function resolveOgImageUrl(
  img: ImageValue | null | undefined,
  origin: string,
): string | undefined {
  if (!img || typeof img !== "object") return undefined;

  if (typeof img.src === "string" && img.src) {
    return img.src.startsWith("http") ? img.src : `${origin}${img.src}`;
  }
  const storageKey =
    typeof img.meta?.storageKey === "string" ? img.meta.storageKey : img.id;

  return storageKey
    ? `${origin}/_emdash/api/media/file/${storageKey}`
    : undefined;
}
