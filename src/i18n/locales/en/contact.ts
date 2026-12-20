import type { ContactCopy } from "@/i18n/types";

export const contactEn: ContactCopy = {
	eyebrowFallback: "Contact Us",
	headingFallback: "Plan Your Global Hospitality Career",
	leadFallback:
		"Your career journey in hospitality and plantation starts with one conversation. Our admissions team is ready to answer all questions from you and your parents.",
	officialContactKicker: "Official Campus Contact",
	officialContactLead:
		"Reach our admissions and consulting team directly, or schedule a campus tour with your parents.",
	addressLabel: "Campus address",
	whatsappPhoneLabel: "WhatsApp & phone",
	directCall: (phone) => `Direct call (${phone})`,
	emailLabel: "Official email",
	officeHoursLabel: "Office hours",
	campusMapKicker: "Denpasar Campus Location",
	campusMapHeading: "Visit MTC Internasional Campus",
	mapsDirectionsBtn: "Google Maps Directions",
	mapIframeTitle: "MTC Internasional Denpasar Campus Location Map",
	faqKickerFallback: "Frequently Asked Questions",
	faqHeadingFallback: "Commonly Asked Questions",
	faqQuestionCount: (count) => `${count} ${count === 1 ? "Question" : "Questions"}`,
	faqEmpty: "Frequently asked questions are not available yet.",
	faqTopics: {
		pendaftaran: "Admission & Requirements",
		program: "Programs & Curriculum",
		"penempatan-luar-negeri": "Career Recommendation & Pathway",
		"biaya-durasi": "Tuition & Training Duration",
		legalitas: "Official LPK Legal Status (NIB & Standard Certificate)",
	},
};
