import type { CommonCopy } from "@/i18n/types";

export const commonEn: CommonCopy = {
	nav: {
		skipToContent: "Skip to content",
		primaryNavLabel: "Primary navigation",
		toggleMenu: "Navigation menu",
		submenuLabel: (label) => `${label} submenu`,
		languageSwitcherLabel: "Select language",
		scrollTabsLeft: "Scroll tabs left",
		scrollTabsRight: "Scroll tabs right",
		home: "Home",
		about: "About Us",
		programs: "Programs",
		articles: "Articles",
		gallery: "Gallery",
		contact: "Contact",
	},
	footer: {
		ctaKicker: "Start Your Global Career",
		ctaHeading: "Ready to start your career in hospitality and plantation?",
		ctaLead:
			"Consult upcoming intake schedules and CV & interview preparation with the MTC Internasional team. For overseas job opportunities, visit the Dream Career website.",
		ctaWhatsapp: "WhatsApp Consultation",
		exploreTitle: "Explore",
		programsTitle: "Vocational Programs",
		contactTitle: "Denpasar Campus",
		openInMaps: "Open in Google Maps",
		backToTop: "Back to top",
		officialLicenseNote:
			"Licensed Vocational Center • NIB: 1408230021705 • Standard Certificate: 14082300217050002",
	},
	whatsapp: {
		floatingTitle: "Chat via WhatsApp",
		floatingAriaLabel: "Consult via MTC Internasional WhatsApp",
		chatWhatsapp: "Chat on WhatsApp",
		consultViaWa: "Consult Program via WA",
	},
	testimonials: {
		ariaLabel: "MTC Internasional Alumni Testimonials",
		deckHint: "Click photo or use arrows to switch stories",
		ratingAriaLabel: "5 out of 5 stars — Verified alumni",
		selectStoryLabel: "Select alumni story",
		prevLabel: "Previous testimonial",
		nextLabel: "Next testimonial",
		slideAriaLabel: (index, name) => `View testimonial ${index + 1}: ${name}`,
		verifiedAlumni: "Verified Alumni",
	},
	cta: {
		headingFallback: "Ready to take your first step toward a global career?",
		registerOnlineNow: "Register Online Now",
		registerOnline: "Register Online",
		whatsappConsult: "WhatsApp Consultation",
	},
	pagination: {
		navLabel: "Pagination",
		firstPage: "First page",
		nextPage: "Next page",
		backToFirstPage: "Back to first page",
	},
	about: {
		establishedLabel: "Established",
		campusLocationLabel: "Campus Location",
	},
	partners: {
		typeLabels: {
			education: "European Campus",
			employer: "Industry Partner",
			p3mi: "Official Processing Partner",
			industry: "Industry Network",
		},
		groupedTitles: {
			education: "European Partner Campus",
			employer: "Employers & Hotel Groups",
			p3mi: "Official Processing Partner",
			industry: "Global Industry Network",
		},
		partnerFallback: "Partner",
		countLabel: (count) => `${count} ${count === 1 ? "Partner" : "Partners"}`,
		empty:
			"Official partner entries are not yet available. Add entries to the Partners collection in EmDash Admin.",
		industryAriaLabel: "Hospitality and plantation industry partners",
		industryStripLabel: "Industry Partner & Career Recommendation Network",
	},
};
