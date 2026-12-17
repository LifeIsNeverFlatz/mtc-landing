import type { GalleryCopy } from "@/i18n/types";

export const galleryId: GalleryCopy = {
	allFilter: "Semua",
	allLabel: "Semua",
	filterAriaLabel: "Filter album galeri",
	headingFallback: "Galeri Praktik & Kegiatan MTC Internasional",
	showingCount: (count) => `MENAMPILKAN ${count} DOKUMENTASI KAMPUS.`,
	showingDocs: (count) => `Menampilkan ${count} dokumentasi kampus.`,
	showingAlbum: (count, albumLabel) =>
		`Menampilkan ${count} foto pada album ${albumLabel}.`,
	empty: "Belum ada dokumentasi foto untuk kategori ini.",
	emptyAlbumKicker: "Album Belum Terisi",
	emptyAlbumHeading: (albumLabel) =>
		`Belum ada dokumentasi pada album “${albumLabel}”`,
	emptyAllHeading: "Belum ada dokumentasi galeri",
	emptyAlbumBody:
		"Silakan pilih album praktik lain atau tampilkan kembali seluruh dokumentasi kampus MTC Internasional.",
	emptyAllBody:
		"Foto dokumentasi kegiatan kampus akan tampil di sini setelah ditambahkan melalui admin EmDash.",
	showAllBtn: "Tampilkan Semua Dokumentasi",
	lightboxFallbackTitle: "Dokumentasi Kampus",
	visitCampusKicker: "Kunjungan Kampus Bali",
	visitCampusHeading: "Lihat Langsung Laboratorium Praktik Kami",
	visitCampusLead:
		"Ajak orang tua mengunjungi kampus Pedungan, Denpasar Selatan untuk melihat fasilitas praktik dan berdiskusi langsung bersama konsultan kami.",
	visitCampusCta: "Jadwalkan Kunjungan via WhatsApp",
	scheduleVisitBtn: "Jadwalkan Kunjungan",
	mapIframeTitle: (institutionName) => `Peta Lokasi ${institutionName}`,
	closeLightbox: "Tutup pratinjau foto",
	prevPhoto: "Foto sebelumnya",
	nextPhoto: "Foto berikutnya",
	prevBtn: "Sebelumnya",
	nextBtn: "Berikutnya",
};
