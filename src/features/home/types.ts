import type {
	ContentEntry,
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

export interface HomeGalleryItem {
	entry: GalleryItemEntry;
	albums: TaxonomyTerm[];
}

export interface HomePostItem {
	post: PostEntry;
	tags: Array<{ slug: string; label: string }>;
}
