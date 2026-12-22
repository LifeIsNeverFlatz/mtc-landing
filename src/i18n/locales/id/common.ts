import type { CommonCopy } from "@/i18n/types";

export const commonId: CommonCopy = {
	nav: {
		skipToContent: "Lewati ke konten",
		primaryNavLabel: "Navigasi utama",
		toggleMenu: "Menu navigasi",
		submenuLabel: (label) => `Submenu ${label}`,
		languageSwitcherLabel: "Pilih bahasa",
		scrollTabsLeft: "Geser tab ke kiri",
		scrollTabsRight: "Geser tab ke kanan",
		home: "Beranda",
		about: "Tentang Kami",
		programs: "Program",
		articles: "Artikel",
		gallery: "Galeri",
		contact: "Kontak",
	},
	footer: {
		ctaKicker: "Mulai Langkah Karir Global",
		ctaHeading: "Siap berkarir di industri perhotelan & perkebunan?",
		ctaLead:
			"Konsultasikan jadwal gelombang terdekat dan persiapan CV & interview bersama tim MTC Internasional. Info peluang kerja luar negeri kunjungi website Dream Career.",
		ctaWhatsapp: "Konsultasi WhatsApp",
		exploreTitle: "Eksplorasi",
		programsTitle: "Program Vokasi",
		contactTitle: "Kampus Denpasar",
		openInMaps: "Buka di Google Maps",
		backToTop: "Kembali ke atas",
		officialLicenseNote:
			"LPK Resmi • NIB: 1408230021705 • Sertifikat Standar: 14082300217050002",
	},
	whatsapp: {
		floatingTitle: "Konsultasi via WhatsApp",
		floatingAriaLabel: "Konsultasi melalui WhatsApp MTC Internasional",
		chatWhatsapp: "Chat WhatsApp",
		consultViaWa: "Konsultasi Program via WA",
	},
	testimonials: {
		ariaLabel: "Testimoni Alumni MTC Internasional",
		deckHint: "Klik foto atau gunakan panah untuk mengganti cerita",
		ratingAriaLabel: "Rating 5 dari 5 bintang — Alumni terverifikasi",
		selectStoryLabel: "Pilih alumni",
		prevLabel: "Testimoni sebelumnya",
		nextLabel: "Testimoni berikutnya",
		slideAriaLabel: (index, name) => `Lihat testimoni ${index + 1}: ${name}`,
		verifiedAlumni: "Alumni Terverifikasi",
	},
	cta: {
		headingFallback: "Siap memulai langkah menuju karir global kamu?",
		registerOnlineNow: "Daftar Online Sekarang",
		registerOnline: "Daftar Online",
		whatsappConsult: "Konsultasi WhatsApp",
	},
	pagination: {
		navLabel: "Paginasi",
		firstPage: "Halaman pertama",
		nextPage: "Halaman berikutnya",
		backToFirstPage: "Kembali ke halaman pertama",
	},
	about: {
		establishedLabel: "Resmi Berdiri",
		campusLocationLabel: "Lokasi Kampus",
	},
	partners: {
		typeLabels: {
			education: "Kampus Eropa",
			employer: "Mitra Industri",
			p3mi: "Mitra Pengurusan Resmi",
			industry: "Jejaring Industri",
		},
		groupedTitles: {
			education: "Kampus Mitra Eropa",
			employer: "User / Grup Hotel",
			p3mi: "Mitra Pengurusan Resmi",
			industry: "Jejaring Industri Global",
		},
		partnerFallback: "Mitra",
		countLabel: (count) => `${count} Mitra`,
		empty:
			"Data mitra resmi belum tersedia. Tambahkan entri pada koleksi Partners di admin EmDash.",
		industryAriaLabel: "Mitra industri perhotelan dan perkebunan",
		industryStripLabel: "Jejaring Mitra Industri & Rekomendasi Karir",
	},
};
