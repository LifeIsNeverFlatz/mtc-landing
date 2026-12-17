import type { GalleryCopy } from "@/i18n/types";

export const galleryEn: GalleryCopy = {
	allFilter: "All",
	allLabel: "All",
	filterAriaLabel: "Filter gallery albums",
	headingFallback: "MTC Internasional Practice & Campus Gallery",
	showingCount: (count) => `SHOWING ${count} CAMPUS PHOTOS.`,
	showingDocs: (count) => `Showing ${count} campus photos.`,
	showingAlbum: (count, albumLabel) =>
		`Showing ${count} photos in ${albumLabel}.`,
	empty: "No gallery photos found for this category yet.",
	emptyAlbumKicker: "Empty Album",
	emptyAlbumHeading: (albumLabel) =>
		`No photos in the “${albumLabel}” album yet`,
	emptyAllHeading: "No gallery photos yet",
	emptyAlbumBody:
		"Choose another practice album or return to view all MTC Internasional campus documentation.",
	emptyAllBody:
		"Campus practice photos will appear here once added via EmDash Admin.",
	showAllBtn: "Show All Photos",
	lightboxFallbackTitle: "Campus Documentation",
	visitCampusKicker: "Visit Our Campus",
	visitCampusHeading: "Experience Our Practice Laboratories Firsthand",
	visitCampusLead:
		"Bring your parents to visit our Pedungan, South Denpasar campus to tour our training labs and meet our consultants.",
	visitCampusCta: "Schedule a Visit via WhatsApp",
	scheduleVisitBtn: "Schedule a Visit",
	mapIframeTitle: (institutionName) => `${institutionName} Location Map`,
	closeLightbox: "Close photo viewer",
	prevPhoto: "Previous photo",
	nextPhoto: "Next photo",
	prevBtn: "Previous",
	nextBtn: "Next",
};
