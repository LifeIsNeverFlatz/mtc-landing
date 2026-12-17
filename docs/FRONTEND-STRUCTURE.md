# Panduan struktur frontend MTC

Mulai dari fitur yang memakai kode tersebut. Untuk perubahan pada halaman yang sudah ada, buka [daftar route](../README.md#pages--routes), cari file di `src/pages/`, lalu ikuti import ke komponen yang merender bagian tersebut.

Panduan ini menjelaskan penerapan [aturan arsitektur proyek](../AGENTS.md#frontend-architecture). Perbarui contoh di sini saat lokasi file atau tanggung jawab folder berubah.

## Peta direktori

```text
src/
├── pages/                Route Astro, status HTTP, dan pembacaan data
│   ├── en/               Route bahasa Inggris
│   └── api/              Endpoint HTTP
├── features/             Tampilan dan logika khusus fitur
│   ├── about/
│   ├── contact/
│   ├── events/
│   ├── gallery/
│   ├── home/
│   └── programs/
├── layouts/              Kerangka dokumen dan slot halaman
├── components/
│   ├── layout/           Bagian kerangka situs
│   ├── shared/           Komponen gabungan lintas fitur
│   └── ui/               Elemen UI dasar
├── i18n/                 Teks antarmuka dan helper bahasa
├── styles/               CSS global dan tema
├── utils/                Helper lintas fitur
└── live.config.ts        Registrasi loader EmDash
```

## Contoh alur halaman program

1. [Route Inggris](../src/pages/en/programs/index.astro) memakai kembali [route daftar program](../src/pages/programs/index.astro). Saat menambah bahasa, gunakan layar yang sama. Pertahankan penanganan khusus bahasa di route yang memerlukannya, seperti [validasi kategori Inggris](../src/pages/en/category/[slug].astro).
2. Route daftar program menentukan bahasa, mengambil data, dan mendaftarkan cache hint. Route menyusun [Base.astro](../src/layouts/Base.astro) dan meneruskan data melalui props ke [ProgramListModule](../src/features/programs/components/ProgramListModule/index.astro).
3. Modul menyusun tampilan dengan [ProgramCard](../src/components/shared/ProgramCard/index.astro) dan [ButtonGroup](../src/components/ui/ButtonGroup.astro). Untuk mengubah susunan daftar, edit modul. Untuk mengubah kartu di semua fitur, edit komponen kartu dan cek semua pemakainya.
4. [ProgramDetailModule](../src/features/programs/components/ProgramDetailModule/index.astro) tetap di fitur `programs`. Daftar dan detail merupakan bagian dari alur yang sama.

## Menentukan lokasi file baru

| Kebutuhan | Lokasi dan contoh |
| --- | --- |
| Parameter URL, pagination, redirect, 404, atau endpoint | `pages/`. Markup sederhana yang hanya dipakai satu kali boleh tetap di route. |
| Layar fitur yang cukup kompleks | `features/<fitur>/components/<NamaLayar>Module/index.astro`. Gunakan kebab-case untuk folder fitur dan PascalCase untuk nama komponen. |
| Bagian privat satu layar | Letakkan di sebelah `index.astro`, seperti [HeroBannerSection](../src/features/home/components/HomeLandingModule/HeroBannerSection.astro). |
| Tipe, validasi, atau helper khusus fitur | Simpan di fitur pemilik. Lihat [tipe home](../src/features/home/types.ts). Buat file atau subfolder saat ada kebutuhan konkret. |
| Tombol, badge, atau elemen UI dasar | `components/ui/`. Gunakan props bertipe atau slot. Hindari aturan bisnis dan akses CMS di sini. |
| Header, footer, atau bagian situs yang selalu tampil | `components/layout/`. [Base.astro](../src/layouts/Base.astro) memasok data global melalui props. |
| Teks antarmuka tetap | Tambahkan padanan di `i18n/locales/id/` dan `i18n/locales/en/`. Periksa [kontrak tipe](../src/i18n/types.ts) dan [registrasi teks](../src/i18n/index.ts). Konten yang diedit tim editorial tetap di CMS. |
| Helper lintas fitur | Gunakan nama sesuai tugas di `utils/`, seperti [og-image.ts](../src/utils/og-image.ts). |
| Tampilan komponen atau tema situs | CSS lokal di komponen. Untuk aturan global dan tema, ikuti [panduan CSS](./DESIGN-SYSTEM.md#2-arsitektur-lapisan-css--styling). |

Untuk layar artikel yang masih dirender di [route posts](../src/pages/posts/index.astro), mulai perubahan dari route tersebut. Jika perlu memisahkan layar daftar, gunakan `features/posts/components/PostsListModule/index.astro`. Ini contoh lokasi baru.

## Kapan komponen masuk shared?

Hitung fitur berbeda yang memakai komponen. Daftar, detail, dan terjemahan satu fitur tetap dihitung satu kali.

| Pemakai | Keputusan |
| --- | --- |
| Satu fitur | Simpan di fitur pemilik. Jika dipakai beberapa layar, buat `components/<NamaKomponen>/index.astro` di fitur itu. |
| Dua fitur | Fitur kedua boleh mengimpor entrypoint milik fitur pertama secara satu arah. Contohnya [ContactModule](../src/features/contact/components/ContactModule/index.astro) memakai [FaqAccordion](../src/features/home/components/FaqAccordion/index.astro) milik `home`. |
| Tiga fitur atau lebih | Ketika fitur ketiga mulai memakai komponen yang bisa digunakan bersama, pindahkan ke `components/shared/<NamaKomponen>/index.astro`. Contohnya `ProgramCard` dipakai oleh `home`, `about`, dan `programs`. Perbarui semua import dan hapus lokasi lama. |

Aturan jumlah pemakai berlaku untuk komponen gabungan. Elemen UI dasar dan bagian kerangka situs punya lokasi sendiri. Tiga file bawaan di akar `components/` adalah pengecualian yang tetap digunakan, yaitu `Byline.astro`, `Pagination.astro`, dan `PostCard.astro`. Jangan menambah file baru di akar tersebut.

## Batas import dan data

Gunakan alias dari [tsconfig.json](../tsconfig.json) dan arahkan import langsung ke file tujuan. Contoh dari modul beranda dan bagian privatnya berikut menunjukkan tiga pola import.

```ts
import ProgramCard from "@/components/shared/ProgramCard/index.astro";
import HeroBannerSection from "./HeroBannerSection.astro";
import type { PageSectionsHeroBannerBlock } from "@emdash-env";
```

- `@/` mengacu ke `src/`, `./` ke file lokal, dan `@emdash-env` ke tipe hasil generasi CMS.
- Fitur lain hanya boleh mengakses entrypoint komponen yang dibagikan. Jaga komponen privat, query, dan validator di fitur pemilik. Hindari import melingkar dan file yang hanya meneruskan ekspor.
- Komponen `shared/` boleh menyusun komponen shared lain dan UI. Komponen `ui/` hanya menyusun UI. Keduanya tidak mengimpor fitur, route, atau layout.
- Jalankan query di frontmatter route. Jika perlu dipakai ulang, pisahkan ke modul khusus server di fitur pemilik. Pertahankan keputusan HTTP dan registrasi cache di route. Bedakan kegagalan query, hasil kosong, dan entri yang hilang.
- Kirim data tampilan melalui `Props`. Jauhkan query CMS, akses database, dan rahasia dari skrip browser.

## Sebelum merge

- Cek semua pemakai komponen yang berubah dan pastikan import lama sudah hilang setelah pemindahan.
- Jalankan `bun run typecheck` untuk perubahan kode. Uji route terdampak dalam bahasa Indonesia dan Inggris bila tersedia.
- Untuk perubahan UI, cek desktop, ponsel, dan navigasi keyboard. Untuk perubahan data, cek kondisi kosong, gagal, 404, dan pagination yang relevan.
