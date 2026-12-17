import type { EventsCopy } from "@/i18n/types";

export const eventsEn: EventsCopy = {
	navLabel: "Events",
	kicker: "Campus & Selection Events",
	heading: "Schedules, Hiring Interviews & Partner Visits",
	lead: "Stay updated on international hiring interviews, intensive workshops, and official campus events at MTC Internasional Bali.",
	viewAll: "View all events",
	viewDetail: "View event details",
	registerEvent: "Register for Event",
	askSchedule: "Ask Schedule via WA",
	empty: "No campus or selection events are scheduled at the moment.",
	backToEvents: "Back to all events",
	dateLabel: "Event Date",
	timeLabel: "Time",
	locationLabel: "Location",
	categoryLabel: "Event Category",
	summaryHeading: "Event Overview",
	otherEventsKicker: "More Events",
	otherEventsHeading: "Other MTC Schedules & Events",
	typeLabels: {
		training: "Training",
		recruitment: "Recruitment",
		visit: "Partner Visit",
		campus: "Campus",
	},
	whatsappInquiry: (title, fullDate) =>
		`Hello MTC Internasional, I would like information about the event "${title}" (${fullDate}).`,
};
