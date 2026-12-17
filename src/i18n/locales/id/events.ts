import type { EventsCopy } from "@/i18n/types";

export const eventsId: EventsCopy = {
	navLabel: "Agenda",
	kicker: "Agenda Kampus & Seleksi",
	heading: "Jadwal Kegiatan, Seleksi & Kunjungan Mitra",
	lead: "Pantau jadwal final interview mitra internasional, pelatihan intensif, dan agenda resmi kampus MTC Internasional Bali.",
	viewAll: "Lihat semua agenda",
	viewDetail: "Lihat detail agenda",
	registerEvent: "Daftar Agenda",
	askSchedule: "Tanya Jadwal via WA",
	empty: "Belum ada agenda kampus atau seleksi terjadwal saat ini.",
	backToEvents: "Kembali ke semua agenda",
	dateLabel: "Tanggal Kegiatan",
	timeLabel: "Jam Pelaksanaan",
	locationLabel: "Lokasi",
	categoryLabel: "Jenis Agenda",
	summaryHeading: "Ringkasan Kegiatan",
	otherEventsKicker: "Agenda Lainnya",
	otherEventsHeading: "Jadwal & Kegiatan MTC Lainnya",
	typeLabels: {
		training: "Pelatihan",
		recruitment: "Rekrutmen",
		visit: "Kunjungan",
		campus: "Kampus",
	},
	whatsappInquiry: (title, fullDate) =>
		`Halo MTC Internasional, saya ingin menanyakan informasi mengenai agenda "${title}" (${fullDate}).`,
};
