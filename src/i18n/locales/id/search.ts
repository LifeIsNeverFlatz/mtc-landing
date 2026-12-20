import type { SearchCopy } from "@/i18n/types";

export const searchId: SearchCopy = {
	pageTitle: "Pencarian",
	title: (query) => `Pencarian: ${query}`,
	metaDescription:
		"Cari program pelatihan vokasi, berita & artikel, halaman informasi, dan FAQ MTC Internasional.",
	eyebrow: "Pencarian Situs",
	heading: "Apa yang sedang kamu cari?",
	formAriaLabel: "Pencarian konten MTC Internasional",
	label: "Cari program, berita, halaman, atau FAQ",
	placeholder: "Cari housekeeping, perkebunan, atau artikel...",
	submit: "Cari",
	helperStart:
		"Mencari di seluruh program vokasi, berita & artikel, halaman profil, serta FAQ. Belum yakin mulai dari mana? ",
	helperExplorePrograms: "Jelajahi semua program",
	helperOr: " atau ",
	helperReadNews: "baca berita terbaru",
	helperEnd: ".",
	unavailableTitle: "Layanan pencarian sedang tidak tersedia",
	unavailableBody:
		"Silakan jelajahi daftar program atau berita resmi MTC Internasional secara langsung.",
	unavailableProgramsCta: "Lihat Semua Program",
	unavailableNewsCta: "Semua Berita",
	resultsTop: (count, query) => `${count} hasil teratas untuk “${query}”`,
	resultsFound: (count, query) => `${count} hasil ditemukan untuk “${query}”`,
	allPrograms: "Semua program",
	noResults: (query) => `Tidak ada hasil untuk “${query}”`,
	noResultsBody:
		"Periksa ejaan kata kunci, gunakan istilah yang lebih umum, atau jelajahi program dan berita secara langsung.",
	exploreProgramsCta: "Jelajahi Program",
	allNewsCta: "Lihat Semua Berita",
	collectionLabels: {
		posts: "Berita & Artikel",
		programs: "Program Vokasi",
		pages: "Halaman",
		faqs: "FAQ",
	},
	untitled: "Tanpa Judul",
};
