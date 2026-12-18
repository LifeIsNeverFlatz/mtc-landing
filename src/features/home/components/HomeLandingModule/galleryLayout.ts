export function resolveBentoSpan(index: number, totalItems: number): string {
	if (totalItems === 3) {
		return index === 0 ? "trio-lead" : "";
	}
	if (totalItems < 4) return "";
	const slot = index % 8;
	if (slot === 0 || slot === 6) return "hero";
	if (slot === 3 || slot === 7) return "wide";
	return "";
}
