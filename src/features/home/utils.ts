import type { PageSectionsBlock } from "../../../emdash-env";
import type { HomeSiteConfig } from "./types";

export const DEFAULT_HOME_SITE_CONFIG: HomeSiteConfig = {
	institutionName: "LPK Mitra Training Center Internasional",
	foundedDate: "15 September 2023",
	ceoName: "I Putu Miasta",
	ceoTitle: "CEO MTC Internasional",
	ceoPhoto: null,
	address:
		"Jl. Pulau Moyo Gg. Taman Suci, Pedungan, Denpasar Selatan, Kota Denpasar, Bali 80222",
	phoneDisplay: "0823-4249-6889",
	phoneTel: "+6282342496889",
	whatsappNumber: "6282342496889",
	email: "info@mtcinternasional.com",
	officeHours: "Senin – Sabtu, 08:00 – 17:00 WITA",
	registrationUrl: "https://forms.gle/J7xnLrJRk5d6ZJRD9",
	registrationCtaLabel: "Daftar Online",
	mapsEmbedUrl:
		"https://maps.google.com/maps?q=MTC%20INTERNASIONAL%20Denpasar&t=m&z=14&output=embed",
	mapsDirectionsUrl: "https://maps.google.com/?q=MTC+INTERNASIONAL+Denpasar",
	stats: [
		{
			value: "120+",
			label: "Alumni Terlatih",
			footnote: "Terserap di hotel, resort & spa internasional",
		},
		{
			value: "3 Bln",
			label: "Durasi Cepat Kerja",
			footnote: "Pelatihan praktik intensif siap seleksi industri",
		},
		{
			value: "4+",
			label: "Negara Kemitraan",
			footnote: "Turki, Montenegro, Australia & Cyprus",
		},
		{
			value: "100%",
			label: "Legalitas P3MI",
			footnote: "Visa, dokumen & kontrak kerja resmi negara",
		},
	],
};

export const FALLBACK_HOME_SECTIONS: PageSectionsBlock[] = [
	{
		_type: "hero_banner",
		_version: 1,
		_key: "fallback-hero",
		eyebrow: "Kuliah Singkat, Cepat Kerja • Denpasar, Bali",
		heading: "Gerbang Karir Global",
		heading_accent: "Perhotelan & Spa",
		description:
			"MTC Internasional membentuk kamu menjadi tenaga profesional siap kerja melalui pelatihan vokasi praktik intensif, penguasaan bahasa asing, dan penempatan luar negeri yang resmi serta terverifikasi.",
		primary_cta_label: "Daftar Online",
		primary_cta_url: "https://forms.gle/J7xnLrJRk5d6ZJRD9",
		secondary_cta_label: "Jelajahi 5 Program",
		secondary_cta_url: "/programs",
		quick_facts: [
			{
				value: "5 Program",
				label: "Housekeeping, F&B, Bartending, Culinary & Spa",
			},
			{
				value: "120+ Alumni",
				label: "Terserap di hotel bintang 5 & spa internasional",
			},
			{
				value: "4 Negara",
				label: "Jejaring Turki, Montenegro, Australia & Cyprus",
			},
			{
				value: "100% Resmi",
				label: "Verifikasi langsung user asing & payung hukum P3MI",
			},
		],
	},
	{
		_type: "partner_showcase",
		_version: 1,
		_key: "fallback-partners",
		eyebrow: "Verifikasi & Kemitraan Resmi",
		heading: "Dipercaya mitra industri internasional dan P3MI resmi.",
		intro:
			"Sejak berdiri pada 15 September 2023 di Denpasar Selatan, MTC Internasional aktif menerima kunjungan verifikasi kualitas langsung dari delegasi pemerintah, grup hotel bintang 5 luar negeri, serta institusi pendidikan hospitality Eropa.",
		cta_label: "Lihat dokumentasi verifikasi resmi",
		cta_url: "/posts",
		mode: "accreditation",
	},
	{
		_type: "program_showcase",
		_version: 1,
		_key: "fallback-programs",
		eyebrow: "Our Programs",
		heading: "Lima Program Pelatihan Vokasi Siap Kerja",
		intro:
			"Dirancang dengan porsi praktik laboratorium intensif, pembiasaan bahasa asing, dan standar pelayanan hotel bintang lima maupun kapal pesiar.",
		only_featured: true,
		limit: 5,
		view_all_label: "Bandingkan semua program",
		view_all_url: "/programs",
	},
	{
		_type: "pathway_spotlight",
		_version: 1,
		_key: "fallback-pathway",
		eyebrow: "International Pathway Education",
		heading: "MTC Bali × Casa College Cyprus",
		lead: "Selain jalur kerja cepat, kamu juga bisa menempuh jalur pendidikan hospitality Eropa melalui kemitraan resmi dengan Casa College (Nicosia, Cyprus) berbasis European Credit Transfer System (ECTS) dan akses mobilitas Erasmus+.",
		steps: [
			{
				step_number: "01",
				title: "Training in Bali — MTC Internasional",
				description:
					"F&B Service, Housekeeping, Barista, Hospitality English, Cruise Preparation, dan Personality Development.",
			},
			{
				step_number: "02",
				title: "European Pathway — Casa College Cyprus",
				description:
					"Pilihan Cruise Ship Hospitality Operations (1 Tahun / 60 ECTS) atau BSc Hotel Administration (4 Tahun / 240 ECTS).",
			},
			{
				step_number: "03",
				title: "Global Industry Exposure",
				description:
					"Magang industri & paparan karier ke hotel bintang lima, fine dining, serta jaringan kapal pesiar internasional.",
			},
		],
		cta_label: "Pelajari Jalur Casa College",
		cta_url: "/posts/mtc-international-bali-x-casa-college-cyprus",
	},
	{
		_type: "stats_cta",
		_version: 1,
		_key: "fallback-stats",
		eyebrow: "Biarkan Data yang Berbicara",
		heading: "Standar Kualitas & Segitiga Pengaman Karir",
		use_global_stats: true,
	},
	{
		_type: "institution_intro",
		_version: 1,
		_key: "fallback-leadership",
		eyebrow: "Pesan Pimpinan",
		heading: "Segitiga Pengaman Karir Global Kamu",
		show_ceo_profile: true,
		ceo_quote:
			"Kami tidak ingin kamu sekadar berangkat—kami ingin kamu berangkat dengan keterampilan berstandar global, kepala tegak, rasa aman, dan kepastian karir melalui jalur yang resmi serta bermartabat.",
		highlights: [
			{
				code: "01 / KUALITAS",
				title: "MTC Internasional",
				description:
					"Kurikulum praktik intensif yang selaras dengan kebutuhan industri global.",
			},
			{
				code: "02 / PENGGUNA",
				title: "User Hotel Bintang 5",
				description:
					"Verifikasi langsung oleh grup hotel bonafide & hiring partner Eropa.",
			},
			{
				code: "03 / PAYUNG HUKUM",
				title: "P3MI Resmi",
				description:
					"Setiap dokumen, visa, dan kontrak kerja terlindungi undang-undang.",
			},
		],
	},
	{
		_type: "cta_banner",
		_version: 1,
		_key: "fallback-cta",
		eyebrow: "Let's Get Started",
		heading: "Siap memulai langkah menuju karir global kamu?",
		lead: "Diskusikan pilihan program, jadwal gelombang terdekat, dan alur penempatan resmi bersama tim konsultan MTC Internasional.",
		primary_cta_label: "Daftar Online Sekarang",
		primary_cta_url: "/contact-us",
		show_whatsapp_cta: true,
	},
	{
		_type: "gallery_showcase",
		_version: 1,
		_key: "fallback-gallery",
		watermark: "Life on campus",
		eyebrow: "Cek Keseruan Kami",
		heading: "Praktik Nyata di Laboratorium Kampus Bali",
		only_home_selection: true,
		limit: 8,
		enable_album_filter: true,
		show_visit_campus: true,
	},
	{
		_type: "testimonial_showcase",
		_version: 1,
		_key: "fallback-testimonials",
		eyebrow: "Alumni Voices",
		heading: "Mereka Telah Membuktikan",
		intro:
			"Kisah nyata para lulusan MTC Internasional yang menembus standar kerja hotel dan spa global.",
		only_featured: true,
		limit: 3,
	},
	{
		_type: "news_showcase",
		_version: 1,
		_key: "fallback-news",
		eyebrow: "Latest News",
		heading: "MTC Event & News",
		limit: 3,
		view_all_label: "Semua berita & artikel",
	},
	{
		_type: "event_showcase",
		_version: 1,
		_key: "fallback-events",
		eyebrow: "Meet MTC • Upcoming Events",
		heading: "Agenda Kampus & Seleksi",
		limit: 3,
	},
	{
		_type: "contact_section",
		_version: 1,
		_key: "fallback-contact",
		eyebrow: "Get In Touch",
		heading: "Konsultasi & Pendaftaran Online",
		intro:
			"Mimpi besar kamu dimulai dari satu langkah kecil. Isi data di bawah agar tim konsultan MTC dapat menghubungi kamu.",
		submit_label: "Kirim Pesan",
		show_faq_beside: true,
		show_direct_contacts: false,
	},
];

export function isExternalHref(href?: string | null): boolean {
	return Boolean(href && /^https?:\/\//i.test(href));
}

export function buildWhatsappHref(
	whatsappNumber?: string | null,
	presetMessage?: string,
): string {
	const digits = (whatsappNumber ?? "").replace(/\D/g, "");
	if (!digits) return "/contact-us";
	if (presetMessage) {
		return `https://wa.me/${digits}?text=${encodeURIComponent(presetMessage)}`;
	}
	return `https://wa.me/${digits}`;
}

export function getInitials(name: string, maxLetters = 2): string {
	return name
		.trim()
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, maxLetters)
		.map((part) => [...part][0]?.toUpperCase() ?? "")
		.join("");
}

export function formatEventDateParts(isoDate: string): {
	day: string;
	monthYear: string;
	fullDate: string;
	isoAttr: string;
} {
	const parsed = new Date(isoDate);
	if (Number.isNaN(parsed.getTime())) {
		return {
			day: "--",
			monthYear: isoDate,
			fullDate: isoDate,
			isoAttr: isoDate,
		};
	}

	const timeZone = "Asia/Makassar";
	const day = new Intl.DateTimeFormat("id-ID", {
		day: "2-digit",
		timeZone,
	}).format(parsed);
	const monthYear = new Intl.DateTimeFormat("id-ID", {
		month: "short",
		year: "numeric",
		timeZone,
	}).format(parsed);
	const fullDate = new Intl.DateTimeFormat("id-ID", {
		day: "numeric",
		month: "long",
		year: "numeric",
		timeZone,
	}).format(parsed);

	return {
		day,
		monthYear,
		fullDate,
		isoAttr: parsed.toISOString(),
	};
}
