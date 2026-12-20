export interface HeadingAccentParts {
	before: string;
	accent: string;
}

const SKIP_ACCENT_WORDS = new Set([
	"dan",
	"atau",
	"and",
	"or",
	"the",
	"a",
	"an",
	"of",
	"to",
	"in",
	"on",
	"it",
]);

export function splitHeadingAccent(raw: string): HeadingAccentParts {
	const text = raw.trim();
	const colonMatch = text.match(/^(.*?:)\s+(.+)$/);
	if (colonMatch) {
		return { before: `${colonMatch[1]} `, accent: colonMatch[2] };
	}

	const wordMatch = text.match(/^(.*\s)(\S+)$/);
	if (!wordMatch) {
		return { before: raw, accent: "" };
	}

	const accent = wordMatch[2];
	const clean = accent.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
	if (clean.length <= 2 || SKIP_ACCENT_WORDS.has(clean)) {
		return { before: raw, accent: "" };
	}

	return { before: wordMatch[1], accent };
}
