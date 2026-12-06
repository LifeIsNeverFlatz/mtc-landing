import type {
	ContentEntry,
	ImageValue,
	InferCollectionData,
	TaxonomyTerm,
} from "emdash";

export type ProgramEntry = ContentEntry<InferCollectionData<"programs">>;
export type PartnerEntry = ContentEntry<InferCollectionData<"partners">>;
export type TestimonialEntry = ContentEntry<InferCollectionData<"testimonials">>;
export type PostEntry = ContentEntry<InferCollectionData<"posts">>;
export type EventEntry = ContentEntry<InferCollectionData<"events">>;
export type GalleryItemEntry = ContentEntry<InferCollectionData<"gallery_items">>;
export type FaqEntry = ContentEntry<InferCollectionData<"faqs">>;

export interface HomeStatItem {
	value: string;
	label: string;
	footnote?: string | null;
}

export interface HomeSiteConfig {
	institutionName: string;
	foundedDate?: string;
	ceoName?: string;
	ceoTitle?: string;
	ceoPhoto?: ImageValue | null;
	address: string;
	phoneDisplay: string;
	phoneTel: string;
	whatsappNumber: string;
	email: string;
	officeHours: string;
	registrationUrl: string;
	registrationCtaLabel: string;
	mapsEmbedUrl?: string;
	mapsDirectionsUrl?: string;
	stats: HomeStatItem[];
}

export interface HomeGalleryItem {
	entry: GalleryItemEntry;
	albums: TaxonomyTerm[];
}

export interface HomePostItem {
	post: PostEntry;
	tags: Array<{ slug: string; label: string }>;
}
