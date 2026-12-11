import type { CommonCopy } from "../../types";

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
		prevLabel: "Previous testimonial",
		nextLabel: "Next testimonial",
		slideAriaLabel: (index, name) => `View testimonial ${index + 1}: ${name}`,
		verifiedAlumni: "Verified Alumni",
	},
};
