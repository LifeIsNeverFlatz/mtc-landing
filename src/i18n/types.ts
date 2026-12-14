export type AppLocale = "id" | "en";

export interface CommonCopy {
	nav: {
		skipToContent: string;
		primaryNavLabel: string;
		toggleMenu: string;
		submenuLabel: (label: string) => string;
		languageSwitcherLabel: string;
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
		prevLabel: string;
		nextLabel: string;
		slideAriaLabel: (index: number, name: string) => string;
		verifiedAlumni: string;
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
	faqKickerFallback: string;
	faqHeadingFallback: string;
	faqTopics: Record<string, string>;
}

export interface GalleryCopy {
	allFilter: string;
	showingCount: (count: number) => string;
	empty: string;
	visitCampusKicker: string;
	visitCampusHeading: string;
	visitCampusLead: string;
	visitCampusCta: string;
	closeLightbox: string;
	prevPhoto: string;
	nextPhoto: string;
}

export interface PostsCopy {
	kicker: string;
	heading: string;
	lead: string;
	allCategories: string;
	readMore: string;
	backToPosts: string;
	empty: string;
	relatedHeading: string;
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

export interface UiCopy extends CommonCopy {
	home: HomeCopy;
	program: ProgramsCopy;
	contact: ContactCopy;
	gallery: GalleryCopy;
	posts: PostsCopy;
	events: EventsCopy;
	notFound: NotFoundCopy;
}
