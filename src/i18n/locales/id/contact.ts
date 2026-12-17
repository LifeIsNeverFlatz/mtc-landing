import type { ContactCopy } from "@/i18n/types";

export const contactId: ContactCopy = {
	eyebrowFallback: "Hubungi Kami",
	headingFallback: "Rancang Masa Depan Karir Global Kamu",
	leadFallback:
		"Mimpi besar kamu untuk bekerja di luar negeri dimulai dari satu langkah kecil. Kami siap mendengarkan aspirasi kamu dan menjawab semua pertanyaan kamu bersama orang tua.",
	officialContactKicker: "Kontak Resmi Kampus",
	officialContactLead:
		"Hubungi langsung tim admisi dan konsultan kami atau jadwalkan kunjungan kampus bersama orang tua.",
	addressLabel: "Alamat kampus",
	whatsappPhoneLabel: "WhatsApp & telepon",
	directCall: (phone) => `Telepon langsung (${phone})`,
	emailLabel: "Email resmi",
	officeHoursLabel: "Jam operasional",
	campusMapKicker: "Lokasi Kampus Denpasar",
	campusMapHeading: "Kunjungi Kampus MTC Internasional",
	mapsDirectionsBtn: "Petunjuk Arah Google Maps",
	mapIframeTitle: "Peta Lokasi Kampus MTC Internasional Denpasar",
	faqKickerFallback: "Pertanyaan Umum",
	faqHeadingFallback: "Hal yang Sering Ditanyakan",
	faqQuestionCount: (count) => `${count} Pertanyaan`,
	faqEmpty: "Daftar pertanyaan umum belum tersedia saat ini.",
	faqTopics: {
		pendaftaran: "Pendaftaran & Persyaratan",
		program: "Program Pelatihan Vokasi",
		"penempatan-luar-negeri": "Penempatan Luar Negeri & Pathway",
		"biaya-durasi": "Biaya & Durasi Pelatihan",
		legalitas: "Legalitas & Payung Hukum P3MI",
	},
};
