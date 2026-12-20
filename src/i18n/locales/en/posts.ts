import type { PostsCopy } from "@/i18n/types";

export const postsEn: PostsCopy = {
	kicker: "News & Articles",
	heading: "Campus Updates & Global Career Insights",
	lead: "Coverage of partnership activities, campus events, and hospitality & plantation career preparation guides.",
	allCategories: "All Categories",
	filterCategoryAria: "Filter articles by category",
	readMore: "Read more",
	backToPosts: "Back to all articles",
	empty: "No articles published yet.",
	noMoreArticlesTitle: "No more articles",
	noArticlesTitle: "No articles yet",
	archiveEndText: "You have reached the end of the news archive.",
	relatedHeading: "Related Articles",
	continueReadingHeading: "Continue Reading",
	taxonomiesAria: "Article categories and tags",
	publishedLabel: "Published",
	readingTimeLabel: "Reading time",
	categoryLabel: "Category",
	tagLabel: "Tag",
	locationLabel: "Location",
	partnerCountryLabel: "Partner Country",
	tocTitle: "On this page",
	widgetsSrTitle: "Related Information & Articles",
	categoryPageTitle: (label) => `Category: ${label}`,
	categoryDescriptionFallback: (label, siteTitle) =>
		`Articles in ${label} on ${siteTitle}.`,
	categoryLeadFallback: (label) =>
		`Articles in ${label}, sorted by newest.`,
	tagDescriptionFallback: (label, siteTitle) =>
		`Articles tagged ${label} on ${siteTitle}.`,
	tagLeadFallback: (label) =>
		`Articles tagged ${label}, sorted by newest.`,
	articlesShown: (count) => `${count} ${count === 1 ? "article" : "articles"} shown`,
	noArticlesOnPage: "No articles on this page",
	passedEndText: "You have passed the end of the article list.",
	noArticlesInCategory: "No articles in this category yet",
	noArticlesInCategoryText: (label) =>
		`No articles have been published in ${label} yet.`,
	noArticlesWithTag: "No articles with this tag yet",
	noArticlesWithTagText: (label) =>
		`No articles are tagged with ${label} yet.`,
};
