export type AppLocale = "id" | "en";

export interface CommonCopy {
	nav: {
		skipToContent: string;
		primaryNavLabel: string;
		toggleMenu: string;
		submenuLabel: (label: string) => string;
		languageSwitcherLabel: string;
		scrollTabsLeft: string;
		scrollTabsRight: string;
		home: string;
		about: string;
		programs: string;
		articles: string;
		gallery: string;
		contact: string;
	};
	footer: {
		ctaKicker: string;
		ctaHeading: string;
		ctaLead: string;
		ctaWhatsapp: string;
		exploreTitle: string;
		programsTitle: string;
		contactTitle: string;
		openInMaps: string;
		backToTop: string;
		officialLicenseNote: string;
	};
	whatsapp: {
		floatingTitle: string;
		floatingAriaLabel: string;
		chatWhatsapp: string;
		consultViaWa: string;
	};
	testimonials: {
		ariaLabel: string;
		deckHint: string;
		ratingAriaLabel: string;
		selectStoryLabel: string;
		prevLabel: string;
		nextLabel: string;
		slideAriaLabel: (index: number, name: string) => string;
		verifiedAlumni: string;
	};
	cta: {
		headingFallback: string;
		registerOnlineNow: string;
		registerOnline: string;
		whatsappConsult: string;
	};
	pagination: {
		navLabel: string;
		firstPage: string;
		nextPage: string;
		backToFirstPage: string;
	};
	about: {
		establishedLabel: string;
		campusLocationLabel: string;
	};
	partners: {
		typeLabels: Record<string, string>;
		groupedTitles: Record<string, string>;
		partnerFallback: string;
		countLabel: (count: number) => string;
		empty: string;
		industryAriaLabel: string;
		industryStripLabel: string;
	};
}

export interface HomeCopy {
	faqKicker: string;
	faqHeading: string;
	faqLead: string;
	faqEmpty: string;
	faqViewAll: string;
	emptyPrograms: string;
	emptyTestimonials: string;
	statsAriaLabel: string;
	highlightsAriaLabel: string;
}

export interface ProgramsCopy {
	cardCta: string;
	compareAll: string;
	explorePrograms: string;
	viewAllPrograms: string;
	durationLabel: string;
	learningModeLabel: string;
	certificationLabel: string;
	targetDestinationsLabel: string;
	aboutKicker: string;
	aboutHeading: string;
	requirementsHeading: string;
	registrationInfoEyebrow: string;
	campusLocationLabel: string;
	consultHoursLabel: string;
	competencyKicker: string;
	competencyHeading: string;
	competencyLead: string;
	careerKicker: string;
	careerHeading: string;
	positionPrefix: string;
	galleryKicker: string;
	galleryHeadingPrefix: string;
	galleryAction: string;
	testimonialsKicker: string;
	testimonialsHeadingPrefix: string;
	testimonialsFallbackHeading: string;
	testimonialsLeadSpecific: (title: string) => string;
	testimonialsLeadFallback: string;
	otherProgramsKicker: string;
	otherProgramsHeading: string;
	ctaEyebrow: string;
	ctaHeading: (title: string) => string;
	ctaLead: string;
	eyebrowFallback: string;
	careerProspectsAria: string;
	listTitleFallback: string;
	emptyList: string;
	comparisonKicker: string;
	comparisonHeading: string;
	comparisonLead: string;
	comparisonCaption: string;
	colProgram: string;
	colDuration: string;
	colLearningMode: string;
	colCertification: string;
	colDestinations: string;
	colProspects: string;
	colSyllabusSr: string;
	viewDetail: string;
	comparisonEmpty: string;
	registerProgramFallback: string;
	whatsappInquiry: (title: string) => string;
	comingSoonBadge: string;
	comingSoonCardCta: string;
	comingSoonAboutHeading: string;
	comingSoonStatusEyebrow: string;
	comingSoonStatusLabel: string;
	comingSoonStatusValue: string;
	comingSoonWaCta: string;
	comingSoonExploreActiveCta: string;
	comingSoonWhatsappInquiry: (title: string) => string;
}

export interface ContactCopy {
	eyebrowFallback: string;
	headingFallback: string;
	leadFallback: string;
	officialContactKicker: string;
	officialContactLead: string;
	addressLabel: string;
	whatsappPhoneLabel: string;
	directCall: (phone: string) => string;
	emailLabel: string;
	officeHoursLabel: string;
	campusMapKicker: string;
	campusMapHeading: string;
	mapsDirectionsBtn: string;
	mapIframeTitle: string;
	faqKickerFallback: string;
	faqHeadingFallback: string;
	faqQuestionCount: (count: number) => string;
	faqEmpty: string;
	faqTopics: Record<string, string>;
}

export interface GalleryCopy {
	allFilter: string;
	allLabel: string;
	filterAriaLabel: string;
	headingFallback: string;
	showingCount: (count: number) => string;
	showingDocs: (count: number) => string;
	showingAlbum: (count: number, albumLabel: string) => string;
	empty: string;
	emptyAlbumKicker: string;
	emptyAlbumHeading: (albumLabel: string) => string;
	emptyAllHeading: string;
	emptyAlbumBody: string;
	emptyAllBody: string;
	showAllBtn: string;
	lightboxFallbackTitle: string;
	visitCampusKicker: string;
	visitCampusHeading: string;
	visitCampusLead: string;
	visitCampusCta: string;
	scheduleVisitBtn: string;
	mapIframeTitle: (institutionName: string) => string;
	closeLightbox: string;
	prevPhoto: string;
	nextPhoto: string;
	prevBtn: string;
	nextBtn: string;
}

export interface PostsCopy {
	kicker: string;
	heading: string;
	lead: string;
	allCategories: string;
	filterCategoryAria: string;
	readMore: string;
	backToPosts: string;
	empty: string;
	noMoreArticlesTitle: string;
	noArticlesTitle: string;
	archiveEndText: string;
	relatedHeading: string;
	continueReadingHeading: string;
	taxonomiesAria: string;
	publishedLabel: string;
	readingTimeLabel: string;
	categoryLabel: string;
	tagLabel: string;
	locationLabel: string;
	partnerCountryLabel: string;
	tocTitle: string;
	widgetsSrTitle: string;
	categoryPageTitle: (label: string) => string;
	categoryDescriptionFallback: (label: string, siteTitle: string) => string;
	categoryLeadFallback: (label: string) => string;
	tagDescriptionFallback: (label: string, siteTitle: string) => string;
	tagLeadFallback: (label: string) => string;
	articlesShown: (count: number) => string;
	noArticlesOnPage: string;
	passedEndText: string;
	noArticlesInCategory: string;
	noArticlesInCategoryText: (label: string) => string;
	noArticlesWithTag: string;
	noArticlesWithTagText: (label: string) => string;
}

export interface EventsCopy {
	navLabel: string;
	kicker: string;
	heading: string;
	lead: string;
	viewAll: string;
	viewDetail: string;
	registerEvent: string;
	askSchedule: string;
	empty: string;
	backToEvents: string;
	dateLabel: string;
	timeLabel: string;
	locationLabel: string;
	categoryLabel: string;
	summaryHeading: string;
	otherEventsKicker: string;
	otherEventsHeading: string;
	typeLabels: Record<string, string>;
	whatsappInquiry: (title: string, fullDate: string) => string;
}

export interface NotFoundCopy {
	codeFallback: string;
	headingFallback: string;
	leadFallback: string;
	backHome: string;
	searchLabel: string;
	searchPlaceholder: string;
	searchSubmit: string;
}

export interface SearchCopy {
	pageTitle: string;
	title: (query: string) => string;
	metaDescription: string;
	eyebrow: string;
	heading: string;
	formAriaLabel: string;
	label: string;
	placeholder: string;
	submit: string;
	helperStart: string;
	helperExplorePrograms: string;
	helperOr: string;
	helperReadNews: string;
	helperEnd: string;
	unavailableTitle: string;
	unavailableBody: string;
	unavailableProgramsCta: string;
	unavailableNewsCta: string;
	resultsTop: (count: number, query: string) => string;
	resultsFound: (count: number, query: string) => string;
	allPrograms: string;
	noResults: (query: string) => string;
	noResultsBody: string;
	exploreProgramsCta: string;
	allNewsCta: string;
	collectionLabels: Record<string, string>;
	untitled: string;
}

export interface UiCopy extends CommonCopy {
	home: HomeCopy;
	program: ProgramsCopy;
	contact: ContactCopy;
	gallery: GalleryCopy;
	posts: PostsCopy;
	events: EventsCopy;
	notFound: NotFoundCopy;
	search: SearchCopy;
}
