import type { SearchCopy } from "@/i18n/types";

export const searchEn: SearchCopy = {
	pageTitle: "Search",
	title: (query) => `Search: ${query}`,
	metaDescription:
		"Search MTC Internasional vocational training programs, news & articles, information pages, and FAQs.",
	eyebrow: "Site Search",
	heading: "What are you looking for?",
	formAriaLabel: "Search MTC Internasional content",
	label: "Search programs, news, pages, or FAQs",
	placeholder: "Search housekeeping, plantation, or articles...",
	submit: "Search",
	helperStart:
		"Search across all vocational programs, news & articles, profile pages, and FAQs. Not sure where to start? ",
	helperExplorePrograms: "explore all programs",
	helperOr: " or ",
	helperReadNews: "read the latest news",
	helperEnd: ".",
	unavailableTitle: "Search service is currently unavailable",
	unavailableBody:
		"Please browse our programs or official MTC Internasional news directly.",
	unavailableProgramsCta: "View All Programs",
	unavailableNewsCta: "All News",
	resultsTop: (count, query) =>
		`${count} top result${count === 1 ? "" : "s"} for “${query}”`,
	resultsFound: (count, query) =>
		`${count} result${count === 1 ? "" : "s"} found for “${query}”`,
	allPrograms: "All programs",
	noResults: (query) => `No results for “${query}”`,
	noResultsBody:
		"Check your keyword spelling, use a more general term, or browse our programs and news directly.",
	exploreProgramsCta: "Explore Programs",
	allNewsCta: "View All News",
	collectionLabels: {
		posts: "News & Articles",
		programs: "Vocational Programs",
		pages: "Pages",
		faqs: "FAQ",
	},
	untitled: "Untitled",
};
