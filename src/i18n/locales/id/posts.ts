import type { PostsCopy } from "@/i18n/types";

export const postsId: PostsCopy = {
	kicker: "Berita & Artikel",
	heading: "Kabar Kampus & Wawasan Karir Global",
	lead: "Liputan kunjungan mitra internasional, agenda seleksi kerja, dan panduan persiapan karir perhotelan.",
	allCategories: "Semua Kategori",
	filterCategoryAria: "Filter kategori berita",
	readMore: "Baca selengkapnya",
	backToPosts: "Kembali ke semua artikel",
	empty: "Belum ada artikel yang dipublikasikan.",
	noMoreArticlesTitle: "Tidak ada artikel lagi",
	noArticlesTitle: "Belum ada artikel",
	archiveEndText: "Anda telah mencapai akhir arsip berita.",
	relatedHeading: "Artikel Terkait",
	continueReadingHeading: "Baca Selanjutnya",
	taxonomiesAria: "Kategori dan tag artikel",
	publishedLabel: "Diterbitkan",
	readingTimeLabel: "Waktu baca",
	categoryLabel: "Kategori",
	tagLabel: "Tag",
	locationLabel: "Lokasi",
	partnerCountryLabel: "Negara Mitra",
	tocTitle: "Di halaman ini",
	widgetsSrTitle: "Informasi & Artikel Terkait",
	categoryPageTitle: (label) => `Kategori: ${label}`,
	categoryDescriptionFallback: (label, siteTitle) =>
		`Artikel kategori ${label} di ${siteTitle}.`,
	categoryLeadFallback: (label) =>
		`Artikel kategori ${label}, diurutkan dari yang terbaru.`,
	tagDescriptionFallback: (label, siteTitle) =>
		`Artikel dengan tag ${label} di ${siteTitle}.`,
	tagLeadFallback: (label) =>
		`Artikel dengan tag ${label}, diurutkan dari yang terbaru.`,
	articlesShown: (count) => `${count} artikel ditampilkan`,
	noArticlesOnPage: "Belum ada artikel di halaman ini",
	passedEndText: "Halaman ini telah melewati daftar artikel terakhir.",
	noArticlesInCategory: "Belum ada artikel dengan kategori ini",
	noArticlesInCategoryText: (label) =>
		`Belum ada artikel yang dipublikasikan pada kategori ${label}.`,
	noArticlesWithTag: "Belum ada artikel dengan tag ini",
	noArticlesWithTagText: (label) =>
		`Belum ada artikel yang ditandai dengan tag ${label}.`,
};
