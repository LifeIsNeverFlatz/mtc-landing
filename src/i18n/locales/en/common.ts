import type { CommonCopy } from "@/i18n/types";

export const commonEn: CommonCopy = {
	nav: {
		skipToContent: "Skip to content",
		primaryNavLabel: "Primary navigation",
		toggleMenu: "Navigation menu",
		submenuLabel: (label) => `${label} submenu`,
		languageSwitcherLabel: "Select language",
		home: "Home",
		about: "About Us",
		programs: "Programs",
		articles: "Articles",
		gallery: "Gallery",
		contact: "Contact",
	},
	footer: {
		ctaKicker: "Start Your Global Career",
		ctaHeading: "Ready to work in 5-star hotels & international cruise lines?",
		ctaLead:
			"Consult our upcoming intake schedules, requirements, and official overseas placement pathways with the MTC Internasional team.",
		ctaWhatsapp: "WhatsApp Consultation",
		exploreTitle: "Explore",
		programsTitle: "Vocational Programs",
		contactTitle: "Denpasar Campus",
		openInMaps: "Open in Google Maps",
		backToTop: "Back to top",
		officialLicenseNote: "Licensed Vocational Center & Legal P3MI Placement",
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
			p3mi: "Official P3MI",
			industry: "Industry Network",
		},
		groupedTitles: {
			education: "European Partner Campus",
			employer: "Employers & Hotel Groups",
			p3mi: "Official P3MI Legal Partner",
			industry: "Global Industry Network",
		},
		partnerFallback: "Partner",
		countLabel: (count) => `${count} ${count === 1 ? "Partner" : "Partners"}`,
		empty:
			"Official partner entries are not yet available. Add entries to the Partners collection in EmDash Admin.",
		industryAriaLabel: "Hospitality industry partners",
		industryStripLabel: "Global Industry & Placement Partner Network",
	},
};
