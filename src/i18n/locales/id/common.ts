import type { CommonCopy } from "../../types";

export const commonId: CommonCopy = {
	nav: {
		skipToContent: "Lewati ke konten",
		primaryNavLabel: "Navigasi utama",
		toggleMenu: "Menu navigasi",
		submenuLabel: (label) => `Submenu ${label}`,
		languageSwitcherLabel: "Pilih bahasa",
		home: "Beranda",
		about: "Tentang Kami",
		programs: "Program",
		articles: "Artikel",
		gallery: "Galeri",
		contact: "Kontak",
	},
	footer: {
		ctaKicker: "Mulai Langkah Karir Global",
		ctaHeading: "Siap berkarir di hotel bintang lima & kapal pesiar?",
		ctaLead:
			"Konsultasikan jadwal gelombang terdekat, persyaratan, dan alur penempatan luar negeri resmi bersama tim MTC Internasional.",
		ctaWhatsapp: "Konsultasi WhatsApp",
		exploreTitle: "Eksplorasi",
		programsTitle: "Program Vokasi",
		contactTitle: "Kampus Denpasar",
		openInMaps: "Buka di Google Maps",
		backToTop: "Kembali ke atas",
		officialLicenseNote: "LPK Resmi & Jalur Penempatan P3MI Legal",
	},
	whatsapp: {
		floatingTitle: "Konsultasi via WhatsApp",
		floatingAriaLabel: "Konsultasi melalui WhatsApp MTC Internasional",
		chatWhatsapp: "Chat WhatsApp",
		consultViaWa: "Konsultasi Program via WA",
	},
	testimonials: {
		prevLabel: "Testimoni sebelumnya",
		nextLabel: "Testimoni berikutnya",
		slideAriaLabel: (index, name) => `Lihat testimoni ${index + 1}: ${name}`,
		verifiedAlumni: "Alumni Terverifikasi",
	},
};
