import type { ContentEntry, InferCollectionData } from "emdash";

type ProgramEntry = ContentEntry<InferCollectionData<"programs">>;

const COMING_SOON_RE = /\b(coming\s+soon|segera\s+hadir)\b/i;

/**
 * Returns true when a program is announced as upcoming / in preparation
 * (no finalized curriculum, career prospects, or admission requirements yet,
 * or explicitly labeled as Coming Soon / Segera Hadir).
 */
export function isProgramComingSoon(program: ProgramEntry): boolean {
	const data = program.data;
	const hasStructuredDetails =
		(data.curriculum_highlights?.length ?? 0) > 0 ||
		(data.career_prospects?.length ?? 0) > 0 ||
		(data.requirements?.length ?? 0) > 0;
	if (!hasStructuredDetails) {
		return true;
	}
	return (
		COMING_SOON_RE.test(data.duration ?? "") ||
		COMING_SOON_RE.test(data.eyebrow ?? "")
	);
}
