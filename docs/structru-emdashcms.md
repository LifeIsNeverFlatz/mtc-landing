# Blueprint Struktur Konten EmDash CMS — MTC Internasional

> **Dokumen ini adalah rancangan arsitektur konten & skema EmDash CMS** sebelum masuk ke tahap implementasi kode.
> Disusun berdasarkan:
> 1. Hasil riset konten website eksisting pada [docs/analisa.md](./analisa.md)
> 2. Analisis konfigurasi proyek saat ini (`README.md`, `AGENTS.md`, `package.json`, `astro.config.mjs`, `src/live.config.ts`, `seed/seed.json`, `emdash-env.d.ts`, `src/layouts/Base.astro`, dan `src/pages/*`)
> 3. Spesifikasi resmi EmDash CMS (`emdash@^1.3.0`) beserta referensi `.agents/skills/building-emdash-site/` dan `structuring-mtc-frontend`.

---

## 1. Analisis Kondisi Proyek EmDash Saat Ini

Proyek `mtc-landing` (`mtc-emdash`) saat ini menggunakan **EmDash Blog Template** di atas Astro (`output: "server"`):

| Aspek | Kondisi Eksisting di Proyek | Implikasi untuk Arsitektur MTC |
| --- | --- | --- |
| **Runtime & Adapter** | Astro `^7.3.2` + `@astrojs/node` (`mode: "standalone"`) | Semua halaman CMS wajib *server-rendered* (tidak memakai `getStaticPaths()`). |
| **Database & Storage** | SQLite lokal (`file:./data.db`) + Local storage (`./uploads`, `/_emdash/api/media/file`) | Media dikelola penuh oleh EmDash Media Library; di `seed/seed.json` memakai objek `$media`, di frontend wajib render via `<Image />` dari `emdash/ui`. |
| **EmDash Loader** | `src/live.config.ts` (`_emdash` live collection) | **Boilerplate — jangan diubah.** Semua collection baru otomatis dilayani oleh loader ini. |
| **Seed & Schema** | `seed/seed.json` (terdaftar di `package.json#emdash.seed`) | Menjadi *Single Source of Truth* deklaratif untuk seluruh `settings`, `blockTypes`, `collections`, `taxonomies`, `bylines`, `menus`, `widgetAreas`, `sections`, dan `content`. |
| **Generated Types** | `emdash-env.d.ts` (saat ini baru punya `Page` dan `Post`) | Akan otomatis ter-generate ulang saat dev server dijalankan (`bun dev`) atau via `npx emdash types`. |
| **Fitur Aktif Template** | `posts`, `pages`, `category`, `tag`, `bylines`, menu `primary`, `widgetAreas` (`sidebar`, `footer`), `LiveSearch`, `RSS`, `SEO`, `Comments` | Fondasi Blog, Search, SEO, RSS, dan Layout `Base.astro` sudah tersedia dan bisa langsung diperluas untuk kebutuhan MTC Internasional. |

### Batasan Teknis EmDash CMS yang Menjadi Dasar Desain

Agar rancangan 100% kompatibel dengan `emdash@^1.3.0` tanpa *workaround* rapuh, struktur di bawah mematuhi aturan resmi EmDash:
1. **Format Slug Collection:** hanya huruf kecil, angka, dan underscore (`/^[a-z][a-z0-9_]*$/`), maksimal 63 karakter.
2. **Site Settings Terbatas pada 7 Key Bawaan:** `title`, `tagline`, `logo`, `favicon`, `social`, `timezone`, `dateFormat`. Data institusional tambahan (alamat kampus, WhatsApp, link pendaftaran tunggal, nama CEO, koordinat peta, statistik) **tidak dipaksakan ke `settings`**, melainkan disimpan pada collection singleton `site_config` (1 entry: `main`).
3. **Field `image` Berbentuk Objek:** `{ id, src, alt, width, height, ... }`, bukan string URL.
4. **Aturan Field `blocks` (`blockTypes`):**
   - Wajib didefinisikan di `blockTypes` **sebelum** `collections`, lengkap dengan `currentVersion` & `versions`.
   - Di dalam block **boleh** memakai: `string`, `text`, `url`, `number`, `integer`, `boolean`, `datetime`, `select`, `multiSelect`, `portableText`, `image`, `file`, `repeater`.
   - Di dalam block **tidak boleh** memakai: `reference`, `json`, `slug`, atau *nested* `blocks`.
   - **Konsekuensi Desain:** Section halaman yang menampilkan daftar data relasional (Program, Testimoni, Berita, Event, Mitra, Galeri, FAQ) menggunakan block bertipe *"showcase/feed"* yang hanya menyimpan judul/pengantar/filter/limit, sementara datanya di-query dari collection masing-masing di route Astro.
5. **`entry.id` vs `entry.data.id`:** `entry.id` adalah **slug** (untuk URL), sedangkan `entry.data.id` adalah **ULID database** (untuk API seperti `getEntryTerms`, `getTermsForEntries`, dan `Comments`).
6. **Cache Invalidation:** Semua query konten & site features di route Astro menggunakan `cacheHint` (`Astro.cache.set(cacheHint)` dan varian `*WithCacheHint`).

---

## 2. Prinsip Transformasi Konten (`mtcinternasional.com` → EmDash CMS)

Rancangan ini tidak sekadar memindahkan struktur WordPress lama, tetapi sekaligus **menyelesaikan seluruh masalah konten** yang ditemukan di [docs/analisa.md](./analisa.md):

| Masalah di Website Lama (`analisa.md`) | Solusi di Struktur EmDash CMS Baru |
| --- | --- |
| Prospek karir & heading *Housekeeping* salah salin-tempel ke *F&B Service* dan *Spa Therapyst* | Setiap program menjadi 1 entry terstruktur di collection `programs` dengan field sendiri (`career_prospects`, `gallery`, `curriculum`, dll.). |
| Jumlah program tidak sinkron (Home 4 program, About Us 5 program tanpa halaman Bartending) | Home, About Us, Menu, dan halaman `/programs` semuanya membaca dari 1 collection `programs` yang sama (termasuk `bartending`). |
| Testimoni di-copy-paste manual di 6 halaman berbeda | Disatukan di collection `testimonials` dengan relasi `reference` ke `programs` (bisa tampil semua di Home/About, atau terfilter per program di halaman detail program). |
| 2 nomor HP berbeda, 3 link `Daftar Online` (1 error `404`), peta *London Eye*, ejaan CEO tidak konsisten (`Miasta` vs `Miasa`), teks dummy footer | Seluruh data institusi global disatukan di `settings` + `site_config` (entry `main`). |
| Duplikasi Hero Banner di bawah peta Home & 32 halaman demo template tersisa di sitemap | Dihapus sepenuhnya; halaman disusun bersih via `pages` + `blockTypes`. |
| Konten "tinggi di janji, tipis di detail keputusan" (tidak ada durasi, silabus, syarat, FAQ) | Collection `programs` dilengkapi field opsional terstruktur (`duration`, `curriculum`, `requirements`, `certification`) + collection `faqs`. |
| Event tercampur antara kelas bahasa & ucapan hari raya | Collection `events` dilengkapi field `event_type` (`training`, `recruitment`, `open_house`, `campus_activity`) dan `event_date` bertipe `datetime` agar bisa disortir otomatis. |
| Logo partner & foto galeri tanpa nama/konteks | Collection `partners` menyimpan nama resmi, kategori, negara, logo, dan URL; `gallery_items` menyimpan judul, caption, kategori album, dan relasi program. |

---

## 3. Arsitektur Informasi & Peta Entitas EmDash CMS

```mermaid
flowchart TD
    subgraph Global["Konfigurasi & Navigasi Global"]
        SET["settings (Bawaan EmDash)"]
        CFG["Collection: site_config (1 entry: main)"]
        MENU["menus (primary, footer_explore, footer_programs)"]
        WA["widgetAreas (sidebar, footer)"]
    end

    subgraph Editorial["Halaman & Artikel"]
        BT["blockTypes (12 tipe section terversi)"]
        PAGES["Collection: pages (home, about-us, gallery, contact-us, ...)"]
        POSTS["Collection: posts (Berita, Kemitraan, Verifikasi, Interview)"]
        BYL["bylines (Tim Redaksi, CEO, Mitra)"]
        SEC["sections (Reusable Editor Blocks)"]
    end

    subgraph Domain["Collection Domain MTC (Single Source of Truth)"]
        PROG["Collection: programs (5 Program Pelatihan)"]
        TESTI["Collection: testimonials (Testimoni Alumni)"]
        EVT["Collection: events (Agenda & Seleksi)"]
        PART["Collection: partners (Mitra Global & P3MI)"]
        GAL["Collection: gallery_items (Dokumentasi Foto)"]
        FAQ["Collection: faqs (Pertanyaan Umum)"]
    end

    subgraph Tax["Taxonomies"]
        TCAT["category -> posts"]
        TTAG["tag -> posts"]
        TGAL["gallery_album -> gallery_items"]
    end

    BT --> PAGES
    TESTI -->|reference: program| PROG
    GAL -->|reference: program| PROG
    EVT -->|reference: program| PROG
    BYL --> POSTS
    SEC -.->|disisipkan di Portable Text| POSTS
    TCAT --> POSTS
    TTAG --> POSTS
    TGAL --> GAL
```

---

## 4. Rincian Struktur Schema EmDash CMS (`seed/seed.json`)

### 4.1. `settings` (Pengaturan Situs Bawaan)

| Key | Contoh Nilai untuk MTC | Kegunaan di Frontend |
| --- | --- | --- |
| `title` | `"MTC Internasional"` | Brand header, fallback `<title>`, footer, RSS |
| `tagline` | `"Kuliah Singkat, Cepat Kerja — Gerbang Karir Global"` | Subjudul meta, footer, identitas utama |
| `logo` | Media logo resmi MTC (`$media`) | Logo header & footer |
| `favicon` | Media favicon MTC (`$media`) | Tab browser |
| `social` | `{ instagram, tiktok, facebook, youtube }` | Link media sosial aktif di Hero & Footer |
| `timezone` | `"Asia/Makassar"` | Format tanggal WITA (Denpasar, Bali) |
| `dateFormat` | `"d MMMM yyyy"` | Tampilan tanggal artikel & event |

---

### 4.2. `collections` (9 Collection)

#### 1) `site_config` — Konfigurasi Lembaga (Singleton: 1 Entry `slug: "main"`)
- **Label:** `Site Config` / `Site Config`
- **Supports:** `["revisions"]`
- **UrlPattern:** *(tidak punya route publik sendiri; dibaca oleh `Base.astro` & halaman yang membutuhkan)*

| Field Slug | Label | Type | Required | Keterangan |
| --- | --- | --- | --- | --- |
| `institution_name` | Nama Resmi Lembaga | `string` | Ya | Mis. `LPK Mitra Training Center Internasional` |
| `founded_date` | Tanggal Berdiri | `string` | Tidak | `15 September 2023` |
| `ceo_name` | Nama Pimpinan / CEO | `string` | Tidak | Kunci 1 ejaan baku (konfirmasi: `I Putu Miasta` atau `I Putu Miasa`) |
| `ceo_title` | Jabatan Pimpinan | `string` | Tidak | `CEO MTC Internasional` |
| `ceo_photo` | Foto Pimpinan | `image` | Tidak | Digunakan di section profil Home & About Us |
| `address` | Alamat Kampus | `text` | Ya | `Jl. Pulau Moyo Gg. Taman Suci, Pedungan, Denpasar Selatan, Kota Denpasar, Bali 80222` |
| `phone_display` | Nomor Telepon Tampil | `string` | Ya | 1 nomor baku, mis. `0823-4249-6889` |
| `phone_tel` | Nomor Telepon Link (`tel:`) | `string` | Ya | `+6282342496889` |
| `whatsapp_number` | Nomor WhatsApp | `string` | Ya | `6282342496889` (untuk link `https://wa.me/...`) |
| `email` | Email Resmi | `string` | Ya | `info@mtcinternasional.com` |
| `office_hours` | Jam Operasional | `string` | Tidak | Mis. `Senin – Sabtu, 08:00 – 17:00 WITA` |
| `registration_url` | Link Daftar Online Utama | `url` | Ya | 1 URL aktif tunggal (portal pendaftaran / Google Form resmi) |
| `registration_cta_label` | Label Tombol Daftar | `string` | Ya | `Daftar Online` |
| `maps_embed_url` | URL Embed Google Maps | `url` | Tidak | Google Maps kampus Denpasar, Bali (menggantikan *London Eye*) |
| `maps_directions_url` | Link Buka di Google Maps | `url` | Tidak | Tautan arah langsung ke kampus |
| `copyright_text` | Teks Hak Cipta Footer | `string` | Tidak | `MTC Internasional. All Rights Reserved.` |
| `stats` | Metrik Kunci Lembaga | `repeater` | Tidak | Sub-fields: `value` (`string`, mis. `120+`), `label` (`string`, mis. `Alumni`), `footnote` (`string`, konteks periode/angkatan) |

---

#### 2) `programs` — Program Pelatihan Vokasi
- **Label:** `Programs` / `Program`
- **UrlPattern:** `/programs/{slug}`
- **Supports:** `["drafts", "revisions", "preview", "search", "seo"]`
- **Entry Awal (5 Program):** `housekeeping`, `food-and-beverage-service`, `bartending`, `culinary`, `spa-therapist`

| Field Slug | Label | Type | Required | Searchable | Keterangan |
| --- | --- | --- | --- | --- | --- |
| `title` | Nama Program | `string` | Ya | Ya | Mis. `Housekeeping`, `Food & Beverage Service`, `Bartending`, `Culinary`, `Spa Therapist` |
| `eyebrow` | Label Atas | `string` | Tidak | Tidak | Mis. `Program Pelatihan Vokasi` |
| `short_description` | Ringkasan Kartu | `text` | Ya | Ya | 1–2 kalimat untuk kartu di Home & About Us |
| `description` | Deskripsi Lengkap | `portableText` | Ya | Ya | Penjelasan mendalam fokus & keunggulan program |
| `featured_image` | Gambar Utama | `image` | Ya | Tidak | Foto kartu & header halaman detail program |
| `duration` | Durasi Pelatihan | `string` | Tidak | Tidak | Mis. `3 Bulan (Teori & Praktik Intensif)` — menutup celah info di `analisa.md` |
| `learning_mode` | Metode Belajar | `string` | Tidak | Tidak | Mis. `Praktik Langsung di Lab Kampus & Simulasi Industri` |
| `certification` | Sertifikasi | `string` | Tidak | Tidak | Mis. `Sertifikat Kompetensi LPK & Kesiapan Kerja Global` |
| `target_destinations` | Target Industri / Negara | `string` | Tidak | Ya | Mis. `Hotel Bintang 5, Resort, Kapal Pesiar, Turki, Eropa, Australia` |
| `curriculum_highlights` | Materi / Fokus Pelatihan | `repeater` | Tidak | Tidak | Sub-fields: `topic` (`string`, required), `detail` (`text`) |
| `career_prospects` | Prospek Karir | `repeater` | Ya | Tidak | Sub-fields: `role` (`string`, required, mis. `Commis Chef / Cook`), `summary` (`string`) |
| `career_summary` | Ringkasan Lingkungan Kerja | `text` | Tidak | Tidak | Paragraf penutup prospek karir (hotel, resort, kapal pesiar, dll.) |
| `requirements` | Persyaratan Pendaftaran | `repeater` | Tidak | Tidak | Sub-fields: `item` (`string`, required) |
| `gallery` | Galeri Praktik Program | `repeater` | Tidak | Tidak | Sub-fields: `image` (`image`, required), `caption` (`string`) |
| `registration_url` | Link Pendaftaran Khusus | `url` | Tidak | Tidak | Opsional; jika kosong fallback ke `site_config.registration_url` |
| `display_order` | Urutan Tampil | `integer` | Tidak | Tidak | `1`, `2`, `3`, `4`, `5` |
| `is_featured` | Tampilkan di Beranda | `boolean` | Tidak | Tidak | Kontrol apakah tampil di Home |

---

#### 3) `posts` — Berita, Kemitraan & Artikel Blog
- **Label:** `Posts` / `Post`
- **UrlPattern:** `/posts/{slug}`
- **Supports:** `["drafts", "revisions", "preview", "scheduling", "search", "seo"]`
- **CommentsEnabled:** `false` *(atau `true` hanya jika moderasi komentar disiapkan, sesuai aturan `AGENTS.md`)*
- **Taxonomies:** `category`, `tag`
- **Entry Awal (4 Artikel Eksisting):**
  1. `mtc-international-bali-x-casa-college-cyprus`
  2. `final-interview-montenegro-di-mtc-internasional`
  3. `kunjungan-user-dan-delegasi-walikota-darwin`
  4. `verifikasi-resmi-gm-tayga-group-turki-dan-p3mi`

| Field Slug | Label | Type | Required | Searchable | Keterangan |
| --- | --- | --- | --- | --- | --- |
| `title` | Judul Artikel | `string` | Ya | Ya | Judul lengkap artikel |
| `featured_image` | Gambar Utama | `image` | Tidak | Tidak | Foto liputan / dokumentasi |
| `excerpt` | Ringkasan | `text` | Ya | Ya | Cuplikan untuk kartu Home, daftar `/posts`, SEO fallback, dan RSS |
| `content` | Isi Artikel | `portableText` | Ya | Ya | Konten penuh; mendukung penyisipan reusable `sections` (`/section`) |
| `event_location` | Lokasi Liputan | `string` | Tidak | Tidak | Opsional, mis. `Denpasar, Bali` |
| `partner_country` | Negara Terkait | `string` | Tidak | Ya | Opsional, mis. `Cyprus`, `Montenegro`, `Australia`, `Turki` |
| `is_featured` | Artikel Sorotan | `boolean` | Tidak | Tidak | Menandai artikel pilihan di Home / halaman Blog |

---

#### 4) `testimonials` — Testimoni Alumni
- **Label:** `Testimonials` / `Testimonial`
- **Supports:** `["drafts", "revisions"]`
- **Entry Awal (5 Alumni Eksisting):** `bisma`, `herkualianus-jahung`, `dika-sandi`, `ratih-juliantini`, `ika`

| Field Slug | Label | Type | Required | Keterangan |
| --- | --- | --- | --- | --- |
| `alumni_name` | Nama Alumni | `string` | Ya | Mis. `Bisma`, `Ratih Juliantini`, `Ika` |
| `program` | Program Asal | `reference` | Tidak | Referensi ke entry di collection `programs` (memungkinkan filter testimoni per program!) |
| `role_label` | Label Program / Status | `string` | Ya | Mis. `Alumni Housekeeping`, `Alumni Spa Therapist` |
| `quote` | Kutipan Testimoni | `text` | Ya | Isi testimoni alumni |
| `photo` | Foto Alumni | `image` | Tidak | Foto profil alumni |
| `placement_country` | Negara / Lokasi Penempatan | `string` | Tidak | Mis. `Turki`, `Montenegro`, `Kapal Pesiar` |
| `placement_duration` | Durasi hingga Berangkat | `string` | Tidak | Opsional, mis. `3 Bulan` |
| `is_featured` | Tampilkan di Beranda | `boolean` | Tidak | Menentukan prioritas tampil di Home |
| `display_order` | Urutan Tampil | `integer` | Tidak | Mengatur urutan penampilan |

---

#### 5) `events` — Agenda Kegiatan & Seleksi
- **Label:** `Events` / `Event`
- **Supports:** `["drafts", "revisions", "search"]`
- **Entry Awal:** `turkish-program-speaking-practice` *(dipisahkan dari ucapan hari raya; agenda seleksi/open house mendatang masuk ke sini)*

| Field Slug | Label | Type | Required | Searchable | Keterangan |
| --- | --- | --- | --- | --- | --- |
| `title` | Nama Kegiatan | `string` | Ya | Ya | Mis. `Turkish Program — Speaking & Presentation` |
| `event_type` | Jenis Agenda | `select` | Ya | Tidak | Pilihan: `training` (Pelatihan/Bahasa), `recruitment` (Final Interview / Seleksi), `visit` (Kunjungan Mitra), `campus` (Kegiatan Kampus) |
| `event_date` | Tanggal Kegiatan | `datetime` | Ya | Tidak | ISO 8601 agar bisa disortir kronologis otomatis |
| `time_label` | Jam Pelaksanaan | `string` | Tidak | Tidak | Mis. `08:00 – 10:00 WITA` |
| `location` | Lokasi | `string` | Ya | Tidak | Mis. `Kampus MTC Internasional, Denpasar` |
| `summary` | Deskripsi Singkat | `text` | Ya | Ya | Penjelasan kegiatan |
| `image` | Foto / Poster Kegiatan | `image` | Tidak | Tidak | Visual pendamping kartu agenda |
| `program` | Program Terkait | `reference` | Tidak | Tidak | Opsional, referensi ke `programs` |
| `registration_url` | Link Pendaftaran Event | `url` | Tidak | Tidak | Opsional jika agenda butuh RSVP |
| `is_featured` | Tampilkan di Beranda | `boolean` | Tidak | Tidak | Kontrol tampil di section Upcoming Events Home |

---

#### 6) `partners` — Mitra Industri, Pendidikan & P3MI
- **Label:** `Partners` / `Partner`
- **Supports:** `["drafts", "revisions"]`
- **Entry Awal:** `casa-college-cyprus`, `tayga-group-turki`, `zenz-global-montenegro`, `pt-dwi-citra-putra-mandiri`, beserta seluruh 8 logo mitra eksisting yang diberi nama resmi.

| Field Slug | Label | Type | Required | Keterangan |
| --- | --- | --- | --- | --- |
| `name` | Nama Mitra | `string` | Ya | Mis. `Casa College Cyprus`, `Tayga Group`, `Zenz Global Montenegro`, `PT Dwi Citra Putra Mandiri` |
| `partner_type` | Jenis Kemitraan | `select` | Ya | Pilihan: `education` (Kampus Mitra), `employer` (User / Hotel / Grup), `p3mi` (P3MI / Mitra Penempatan), `industry` (Mitra Industri) |
| `country` | Negara | `string` | Tidak | Mis. `Cyprus`, `Turki`, `Montenegro`, `Australia`, `Indonesia` |
| `logo` | Logo Mitra | `image` | Ya | Dengan `alt` resmi nama mitra |
| `summary` | Peran Kemitraan | `text` | Tidak | Penjelasan singkat peran mitra (mis. *"Mitra eksklusif penempatan resmi P3MI"*) |
| `website_url` | Website Resmi Mitra | `url` | Tidak | Tautan resmi jika ada |
| `display_order` | Urutan Tampil | `integer` | Tidak | Urutan di daftar logo |
| `is_featured` | Tampilkan di Beranda | `boolean` | Tidak | Kontrol tampil di section Partnership Home |

---

#### 7) `gallery_items` — Dokumentasi Foto Kampus & Praktik
- **Label:** `Gallery Items` / `Gallery Item`
- **Supports:** `["drafts", "revisions"]`
- **Taxonomies:** `gallery_album`

| Field Slug | Label | Type | Required | Keterangan |
| --- | --- | --- | --- | --- |
| `title` | Judul Foto | `string` | Ya | Pengganti nama file mentah seperti `DSC03917.jpg` |
| `image` | Foto Dokumentasi | `image` | Ya | Objek media lengkap dengan `alt` deskriptif |
| `caption` | Keterangan Foto | `text` | Tidak | Konteks kegiatan yang terjadi di foto |
| `program` | Program Terkait | `reference` | Tidak | Opsional, referensi ke `programs` |
| `taken_at` | Tanggal Dokumentasi | `datetime` | Tidak | Opsional untuk urutan terbaru |
| `show_on_home` | Tampilkan di Beranda | `boolean` | Tidak | Memilih 8–12 foto terbaik untuk section Galeri di Home |
| `display_order` | Urutan Tampil | `integer` | Tidak | Urutan tampil manual |

---

#### 8) `faqs` — Pertanyaan yang Sering Diajukan (Menutup Celah Konten di `analisa.md`)
- **Label:** `FAQs` / `FAQ`
- **Supports:** `["drafts", "revisions", "search"]`

| Field Slug | Label | Type | Required | Searchable | Keterangan |
| --- | --- | --- | --- | --- | --- |
| `question` | Pertanyaan | `string` | Ya | Ya | Mis. *"Apakah penempatan kerja ke luar negeri di MTC legal dan resmi?"* |
| `answer` | Jawaban | `portableText` | Ya | Ya | Jawaban jelas & menenangkan (legalitas P3MI, durasi, biaya, syarat bahasa) |
| `topic` | Topik FAQ | `select` | Ya | Tidak | Pilihan: `pendaftaran`, `program`, `penempatan-luar-negeri`, `biaya-durasi`, `legalitas` |
| `display_order` | Urutan Tampil | `integer` | Tidak | Tidak | Urutan pertanyaan prioritas |
| `is_featured` | Tampilkan di Beranda / Kontak | `boolean` | Tidak | Tidak | Untuk menampilkan FAQ kunci sebelum form kontak |

---

#### 9) `pages` — Halaman Komposabel Berbasis `blocks`
- **Label:** `Pages` / `Page`
- **UrlPattern:** `/pages/{slug}` *(untuk halaman umum; entry `home`, `about-us`, `gallery`, `contact-us` juga bisa dipetakan langsung ke route top-level `/`, `/about-us`, `/gallery`, `/contact-us`)*
- **Supports:** `["drafts", "revisions", "preview", "search", "seo"]`

| Field Slug | Label | Type | Required | Searchable | Keterangan |
| --- | --- | --- | --- | --- | --- |
| `title` | Judul Halaman | `string` | Ya | Ya | Judul utama halaman & SEO default |
| `subtitle` | Ringkasan / Subjudul | `text` | Tidak | Ya | Ringkasan meta description & pengantar halaman |
| `sections` | Susunan Section Halaman | `blocks` | Tidak | Tidak | `validation.allowedTypes` berisi 12 `blockTypes` di bawah (`maxItems: 20`) |
| `content` | Konten Bebas (Opsional) | `portableText` | Tidak | Ya | Tetap dipertahankan untuk halaman teks sederhana (mis. Kebijakan Privasi, Syarat & Ketentuan) agar kompatibel dengan template starter |

---

### 4.3. `blockTypes` (12 Tipe Section Terversi untuk `pages.sections`)

Seluruh `blockTypes` menggunakan `currentVersion: 1` dan hanya memakai tipe field yang diizinkan EmDash di dalam block (tanpa `reference`, `json`, `slug`, atau nested `blocks`).

| No | Block Slug | Label | Field Utama di Version 1 | Dipakai di Halaman |
| --- | --- | --- | --- | --- |
| 1 | `hero_banner` | Hero Banner | `eyebrow` (`string`), `heading` (`string`, req), `description` (`text`), `primary_cta_label` (`string`), `primary_cta_url` (`url`), `secondary_cta_label` (`string`), `secondary_cta_url` (`url`), `hero_image` (`image`), `show_social_links` (`boolean`) | `home` |
| 2 | `page_header` | Page Header | `eyebrow` (`string`), `heading` (`string`, req), `lead` (`text`), `background_image` (`image`) | `about-us`, `gallery`, `contact-us` |
| 3 | `institution_intro` | Profil Lembaga & Keunggulan | `eyebrow` (`string`), `heading` (`string`, req), `body` (`portableText`), `highlights` (`repeater`: `label`, `description`), `show_ceo_profile` (`boolean`), `cta_label` (`string`), `cta_url` (`url`), `featured_image` (`image`) | `home`, `about-us` |
| 4 | `vision_mission` | Visi & Misi | `eyebrow` (`string`), `vision_heading` (`string`), `vision_text` (`text`, req), `mission_heading` (`string`), `mission_items` (`repeater`: `text` req) | `about-us` |
| 5 | `program_showcase` | Daftar Program Pelatihan | `eyebrow` (`string`), `heading` (`string`, req), `intro` (`text`), `only_featured` (`boolean`), `limit` (`integer`), `show_read_more` (`boolean`) | `home`, `about-us` |
| 6 | `testimonial_showcase` | Testimoni Alumni | `eyebrow` (`string`), `heading` (`string`, req), `intro` (`text`), `only_featured` (`boolean`), `limit` (`integer`), `cta_label` (`string`), `cta_url` (`url`) | `home`, `about-us` |
| 7 | `stats_cta` | Data & Info Pendaftaran | `heading` (`string`, req), `contact_eyebrow` (`string`), `show_whatsapp` (`boolean`), `use_global_stats` (`boolean`), `custom_stats` (`repeater`: `value`, `label`, `footnote`) | `home` |
| 8 | `news_showcase` | Berita & Artikel Terbaru | `eyebrow` (`string`), `heading` (`string`, req), `limit` (`integer`), `view_all_label` (`string`) | `home` |
| 9 | `event_showcase` | Agenda Kegiatan | `eyebrow` (`string`), `heading` (`string`, req), `limit` (`integer`), `only_upcoming` (`boolean`) | `home` |
| 10 | `partner_showcase` | Kemitraan Global | `eyebrow` (`string`), `heading` (`string`, req), `intro` (`text`), `only_featured` (`boolean`) | `home`, `about-us` |
| 11 | `gallery_showcase` | Galeri Foto | `eyebrow` (`string`), `heading` (`string`, req), `only_home_selection` (`boolean`), `limit` (`integer`), `enable_album_filter` (`boolean`) | `home`, `gallery` |
| 12 | `contact_section` | Formulir & Info Kontak | `eyebrow` (`string`), `heading` (`string`, req), `intro` (`text`), `submit_label` (`string`), `show_direct_contacts` (`boolean`), `show_map` (`boolean`) | `contact-us`, `home` *(untuk mode peta lokasi saja atau kontak lengkap)* |
| 13 | `faq_showcase` | Daftar FAQ | `eyebrow` (`string`), `heading` (`string`, req), `topic_filter` (`select`: `all`, `pendaftaran`, `program`, `penempatan-luar-negeri`, `biaya-durasi`, `legalitas`), `limit` (`integer`) | `home`, `contact-us`, `about-us` |
| 14 | `rich_text_section` | Konten Teks Bebas | `eyebrow` (`string`), `heading` (`string`), `body` (`portableText`, req) | Halaman statis umum |

> **Catatan tentang pemisahan tanggung jawab:** Block #5, #6, #8, #9, #10, #11, dan #13 hanya menyimpan konfigurasi presentasi konten (*eyebrow, heading, intro, limit, filter*). Data aktualnya diambil dari collection sumber di route Astro lalu disuntikkan ke komponen renderer, sehingga **editor cukup mengubah data di 1 tempat** tanpa sinkronisasi manual lintas halaman.

---

### 4.4. `taxonomies` (3 Taxonomy)

| Name (Wajib Sama Persis Saat Query!) | Label | Hierarchical | Attached Collections | Initial Terms |
| --- | --- | --- | --- | --- |
| `category` | Categories | `true` | `["posts"]` | `kemitraan-global` (*Kemitraan Global*), `seleksi-penempatan` (*Seleksi & Penempatan*), `kunjungan-resmi` (*Kunjungan Resmi*), `berita-kampus` (*Berita Kampus*) |
| `tag` | Tags | `false` | `["posts"]` | `featured`, `p3mi`, `verifikasi`, `final-interview`, `casa-college`, `turki`, `montenegro`, `australia`, `cyprus` |
| `gallery_album` | Gallery Albums | `false` | `["gallery_items"]` | `housekeeping`, `fb-service`, `bartending`, `culinary`, `spa-therapist`, `kegiatan-kampus`, `kunjungan-global` |

---

### 4.5. `bylines`, `menus`, `widgetAreas`, dan `sections`

#### A. `bylines`
| ID | Slug | Display Name | Catatan |
| --- | --- | --- | --- |
| `byline-mtc-editorial` | `tim-redaksi-mtc` | `Tim Redaksi MTC Internasional` | Menggantikan nama penulis mentah `mtc_admin` |
| `byline-ceo` | `i-putu-miasta` | `I Putu Miasta` | Untuk rilis resmi / sambutan pimpinan |
| `byline-partner` | `kontributor-mitra` | `Kontributor Mitra` | `isGuest: true` |

#### B. `menus`
1. **`primary` (Navigasi Utama Header):**
   - `Home` → `/`
   - `About Us` → `/about-us`
   - `Program` → `/programs` *(mendukung `children` nested menu ke 5 program)*
   - `Blog` → `/posts`
   - `Gallery` → `/gallery`
   - `Contact Us` → `/contact-us`
2. **`footer_explore` (Navigasi Footer Kolom Eksplorasi):**
   - `About Us` (`/about-us`), `Program Pelatihan` (`/programs`), `Berita & Artikel` (`/posts`), `Galeri` (`/gallery`), `Contact Us` (`/contact-us`)
3. **`footer_programs` (Navigasi Footer Kolom Program):**
   - 5 tautan langsung ke `/programs/housekeeping`, `/programs/food-and-beverage-service`, `/programs/bartending`, `/programs/culinary`, `/programs/spa-therapist`

#### C. `widgetAreas`
1. **`sidebar`** *(halaman `/posts` dan `/posts/[slug]`)*:
   - `core:search` (`Search`)
   - `core:categories` (`Kategori`)
   - `core:tags` (`Tag Populer`)
   - `core:recent-posts` (`Artikel Terbaru`, `count: 4`, `showDate: true`)
   - `content` widget (`Konsultasi & Pendaftaran` — ringkasan ajakan daftar + info WhatsApp)
2. **`footer`** *(kolom widget di `Base.astro`)*:
   - `content` widget (`Tentang MTC Internasional` — deskripsi singkat LPK & alamat Denpasar)

#### D. `sections` (Reusable Portable Text Blocks untuk Editor Artikel)
1. **`cta-daftar-online`** — Blok ajakan pendaftaran standar yang dapat disisipkan editor lewat `/section` di akhir artikel berita.
2. **`disclaimer-international-pathway`** — Blok *Important Notice* resmi untuk artikel kerja sama pendidikan tinggi internasional (seperti Casa College Cyprus).

---

## 5. Pemetaan Halaman `mtcinternasional.com` → Struktur EmDash & Route Frontend

Tabel ini menjembatani **konten CMS** ke **arsitektur Astro frontend** (mengikuti aturan `AGENTS.md` & `structuring-mtc-frontend`, tanpa langsung menulis kode):

| Halaman | Route Astro (`src/pages/`) | Sumber Data EmDash CMS | Catatan Pengambilan Data |
| --- | --- | --- | --- |
| **Global Shell** | `src/layouts/Base.astro` | `getSiteSettingsWithCacheHint()`, `getMenuWithCacheHint("primary")`, `getMenuWithCacheHint("footer_explore")`, `getMenuWithCacheHint("footer_programs")`, `getEmDashEntry("site_config", "main")`, `<WidgetArea name="footer" />` | Semua info kontak, CTA `Daftar Online`, dan menu berasal dari CMS (0 hardcoded). |
| **Home** | `src/pages/index.astro` | `getEmDashEntry("pages", "home")` + `site_config/main` + koleksi yang dibutuhkan block (`programs`, `testimonials`, `posts`, `events`, `partners`, `gallery_items`) | Route melakukan *parallel fetch* (`Promise.all`) lalu mendaftarkan seluruh `cacheHint`, kemudian me-render `page.data.sections` lewat `<Blocks />`. |
| **About Us** | `src/pages/about-us.astro` | `getEmDashEntry("pages", "about-us")` + `site_config/main` + `programs` + `testimonials` + `partners` | Menggunakan ulang block renderer yang sama dengan Home (`institution_intro`, `vision_mission`, `program_showcase`, `testimonial_showcase`). |
| **Daftar Program** | `src/pages/programs/index.astro` | `getEmDashCollection("programs", { orderBy: { display_order: "asc" } })` | Halaman indeks baru agar pengguna punya direktori lengkap seluruh 5 program. |
| **Detail Program** | `src/pages/programs/[slug].astro` | `getEmDashEntry("programs", slug)` + `getEmDashCollection("testimonials", { where: { program: program.data.id } })` + fallback testimoni featured + `site_config/main` | `getSeoMeta()` untuk title/meta; `{...program.edit.title}` untuk visual editing. |
| **Daftar Blog** | `src/pages/posts/index.astro` | `getEmDashCollection("posts", { limit, cursor, orderBy: { published_at: "desc" } })` + `getTermsForEntries("posts", ids, "tag")` | Sudah ada di template; cukup sesuaikan taxonomy & copy. |
| **Detail Blog** | `src/pages/posts/[slug].astro` | `getEmDashEntry("posts", slug)` + `<PortableText />` + `<WidgetArea name="sidebar" />` | Sudah ada di template; pertahankan struktur reading view 3 kolom. |
| **Kategori & Tag** | `src/pages/category/[slug].astro` & `src/pages/tag/[slug].astro` | `getTaxonomyTermsWithCacheHint(...)` + `getEmDashCollection("posts", { where: ... })` | Sudah ada di template; otomatis mengikuti term baru MTC. |
| **Gallery** | `src/pages/gallery.astro` | `getEmDashEntry("pages", "gallery")` + `getEmDashCollection("gallery_items")` + `getTaxonomyTermsWithCacheHint("gallery_album")` | Mendukung filter album via query param `?album=...`. |
| **Contact Us** | `src/pages/contact-us.astro` | `getEmDashEntry("pages", "contact-us")` + `site_config/main` + `faqs` (featured) | Formulir kontak diproses lewat Astro endpoint (`src/pages/api/contact.ts`) atau plugin EmDash; peta memakai `site_config.maps_embed_url`. |
| **Halaman Statis Lain** | `src/pages/pages/[slug].astro` | `getEmDashEntry("pages", slug)` | Fallback fleksibel untuk halaman tambahan baru yang dibuat editor lewat Admin UI. |
| **Search & RSS** | `src/pages/search.astro` & `src/pages/rss.xml.ts` | `LiveSearch` / `search(q, { collections: ["posts", "programs", "pages", "faqs"] })` & `getEmDashCollection("posts")` | Pencarian mencakup artikel, program, halaman, dan FAQ. |

### Pemetaan Kepemilikan Frontend (Mengacu ke `AGENTS.md`)

Saat nanti masuk tahap kode, struktur folder frontend mengikuti aturan kepemilikan proyek:
- `src/pages/` → Parsing parameter/query, status HTTP/404, query EmDash, registrasi `Astro.cache.set(cacheHint)`, dan komposisi screen.
- `src/features/<feature>/components/<ScreenName>Module/index.astro` → Modul screen per workflow (contoh fitur: `home`, `about`, `programs`, `posts`, `gallery`, `contact`).
- `src/components/shared/<ComponentName>/index.astro` → Hanya untuk komponen terkomposisi yang dipakai oleh **minimal 3 fitur berbeda** (misalnya `TestimonialList` jika dipakai di `home`, `about`, dan `programs`).
- `src/components/ui/` → Micro-component bebas domain (`Badge.astro`, `SectionHeading.astro`, dll. jika benar-benar dibutuhkan).
- `src/components/layout/` → Bagian shell situs jika dipisah dari `Base.astro` (menerima data via `Props`, tanpa query CMS di dalamnya).
- `src/components/{Byline,Pagination,PostCard}.astro` → Pengecualian template eksisting; tetap digunakan ulang sebagaimana adanya.

---

## 6. Standar Perbaikan Kualitas Konten Sebelum Masuk ke CMS

Sebelum mengisi `content` di `seed/seed.json` atau menginput via Admin UI `/_emdash/admin`, beberapa keputusan konten perlu dikunci agar *taste* website menjadi rapi, konsisten, dan kredibel:

1. **Penyatuan Suara (*Single Voice*):** Pilih satu sapaan konsisten di seluruh halaman—disarankan **"kamu"** (semi-formal, hangat, aspirasional, khas mentor vokasi) dan hapus perubahan mendadak ke *"Anda"* di Culinary/Spa Therapist.
2. **Validasi Fakta Lembaga (Perlu Konfirmasi Pemilik/Tim MTC):**
   - Ejaan baku nama CEO: `I Putu Miasta` atau `I Putu Miasa`?
   - Nomor telepon & WhatsApp resmi utama: `0823-4249-6889` atau `0823-3939-3787`?
   - URL final tujuan tombol `Daftar Online` (menggantikan `mymtc.mtcinternasional.com/register` yang `404` dan 2 Google Forms berbeda).
   - Revisi redaksi **Visi & Misi** agar selaras dengan bidang *Perhotelan, Pariwisata, Kuliner, dan Spa* (menghapus sisa frasa *"informasi dan teknologi internasional"*).
   - Konteks angka metrik (`120 Alumni` & `120 Terserap Industri Luar Negeri`) — perlu periode/tahun atau keterangan tambahan agar kredibel.
3. **Pelengkapan Konten Detail Program:**
   - Menulis ulang **Prospek Karir** khusus untuk *Food & Beverage Service* (Waiter/Waitress, Barista, Banquet Server, F&B Captain/Supervisor, Restaurant Host) dan memastikan *Spa Therapist* memakai judul & ejaan baku (`Spa Therapist`, bukan `Spa Therapyst`).
   - Melengkapi data durasi, ringkasan silabus/materi, dan persyaratan untuk ke-5 program (termasuk *Bartending*).
4. **Pembersihan Artikel Blog:**
   - Menghapus jejak sitasi mentah `(Casa College)` dan `(Steprole)` pada artikel Casa College Cyprus, serta memindahkan blok *Important Notice* menjadi reusable section EmDash.
5. **Komentar Blog:**
   - Memutuskan apakah `commentsEnabled` pada `posts` dimatikan (`false`) untuk mencegah spam, atau diaktifkan dengan alur moderasi di Admin UI (sesuai aturan `AGENTS.md`).

---

## 7. Roadmap Implementasi Bertahap (Setelah Struktur Disetujui)

1. **Fase 1 — Finalisasi Keputusan & Skema (`seed/seed.json`):**
   - Konfirmasi data lembaga (poin 6 di atas) + siapkan aset media lokal/URL resmi untuk `$media`.
   - Tulis `settings`, `blockTypes`, `collections`, `taxonomies`, `bylines`, `menus`, `widgetAreas`, `sections`, dan `content` awal MTC di `seed/seed.json`.
2. **Fase 2 — Bootstrap Database & Type Generation:**
   - Reset `data.db` lokal (jika sudah terisi seed blog lama), jalankan `bun dev`, selesaikan setup wizard di `/_emdash/admin`.
   - Verifikasi seluruh collection, block types, taxonomy, dan entry tampil bersih di Admin UI.
   - Pastikan `emdash-env.d.ts` ter-generate otomatis (atau jalankan `npx emdash types`).
3. **Fase 3 — Integrasi Frontend Bertahap (Route per Route):**
   - Perbarui shell global `Base.astro` (menus, `site_config`, footer, `LiveSearch` lintas collection).
   - Bangun block renderers + halaman `Home`, `About Us`, `Programs` (list & detail), `Gallery`, `Contact Us`, serta sesuaikan `Blog` (`posts`, `category`, `tag`, `search`, `rss.xml`).
4. **Fase 4 — Verifikasi Kualitas:**
   - Jalankan `bun run typecheck`, uji seluruh route (termasuk state kosong, 404, pagination, dan visual editing di Admin), serta cek responsivitas desktop & mobile.
