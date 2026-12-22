import type { ContentEntry, InferCollectionData, MenuItem } from "emdash";
import type { PageSectionsHeroBannerBlock } from "@emdash-env";
import type { AppLocale } from "@/i18n/index";

type ProgramEntry = ContentEntry<InferCollectionData<"programs">>;
type HeroQuickFact = NonNullable<
	PageSectionsHeroBannerBlock["quick_facts"]
>[number];
type HeroButton = NonNullable<PageSectionsHeroBannerBlock["buttons"]>[number];

const PROGRAM_COUNT_VALUE_RE = /^\d+\s+programs?$/i;
const PROGRAM_COUNT_INLINE_RE = /\b(\d+)\s+(programs?)\b/i;

function normalizePathForMatch(rawUrl: string): string {
	const cleaned = rawUrl.trim().split(/[?#]/)[0].replace(/\/+$/, "") || "/";
	if (cleaned === "/en") return "/";
	return cleaned.startsWith("/en/") ? cleaned.slice(3) : cleaned;
}

export function buildProgramMenuItems(programs: ProgramEntry[]): MenuItem[] {
	return programs.map((program) => ({
		id: `program-${program.id}`,
		label: program.data.title,
		url: `/programs/${program.id}`,
		children: [],
	}));
}

export function injectDynamicProgramMenu(
	primaryItems: MenuItem[],
	programItems: MenuItem[],
): MenuItem[] {
	if (programItems.length === 0) return primaryItems;
	return primaryItems.map((item) => {
		if (normalizePathForMatch(item.url) === "/programs") {
			return {
				...item,
				children: programItems,
			};
		}
		return item;
	});
}

function formatProgramShortName(title: string): string {
	const withoutParens = title.replace(/\s*\([^)]*\)/g, "").trim();
	const compact = withoutParens
		.replace(/\bFood\s*&\s*Beverage\b/gi, "F&B")
		.replace(/\s+/g, " ")
		.trim();
	return compact || title.trim();
}

function joinListWithAmpersand(items: string[]): string {
	if (items.length <= 1) return items[0] ?? "";
	if (items.length === 2) return `${items[0]} & ${items[1]}`;
	return `${items.slice(0, -1).join(", ")} & ${items[items.length - 1]}`;
}

export function formatProgramQuickFact(
	programs: ProgramEntry[],
	locale: AppLocale,
): { value: string; label: string } | null {
	const count = programs.length;
	if (count === 0) return null;

	const value =
		locale === "en"
			? `${count} ${count === 1 ? "Program" : "Programs"}`
			: `${count} Program`;

	const shortNames = programs
		.map((program) => formatProgramShortName(program.data.title))
		.filter(Boolean);

	if (shortNames.length <= 5) {
		return {
			value,
			label: joinListWithAmpersand(shortNames),
		};
	}

	const visible = shortNames.slice(0, 4);
	const remaining = shortNames.length - visible.length;
	const moreText =
		locale === "en"
			? `${remaining} more ${remaining === 1 ? "program" : "programs"}`
			: `${remaining} program lainnya`;

	return {
		value,
		label: `${visible.join(", ")} & ${moreText}`,
	};
}

export function syncHeroProgramFacts(
	quickFacts: HeroQuickFact[] | null | undefined,
	programs: ProgramEntry[],
	locale: AppLocale,
): HeroQuickFact[] {
	const list = (quickFacts ?? []).slice(0, 4);
	const dynamicFact = formatProgramQuickFact(programs, locale);
	if (!dynamicFact) return list;

	return list.map((fact) => {
		if (PROGRAM_COUNT_VALUE_RE.test((fact.value ?? "").trim())) {
			return {
				...fact,
				value: dynamicFact.value,
				label: dynamicFact.label,
			};
		}
		return fact;
	});
}

export function syncHeroProgramButtons(
	buttons: HeroButton[] | null | undefined,
	programs: ProgramEntry[],
	locale: AppLocale,
): HeroButton[] {
	const list = buttons ?? [];
	const count = programs.length;
	if (count === 0) return list;

	return list.map((btn) => {
		if (!btn.label || !PROGRAM_COUNT_INLINE_RE.test(btn.label)) {
			return btn;
		}
		const noun =
			locale === "en" ? (count === 1 ? "Program" : "Programs") : "Program";
		return {
			...btn,
			label: btn.label.replace(PROGRAM_COUNT_INLINE_RE, `${count} ${noun}`),
		};
	});
}
