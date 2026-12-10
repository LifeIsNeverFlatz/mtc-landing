# Final Design & Architecture Master Spec — MTC Internasional

> **Status:** Disetujui Klien (*Approved Landing Taste* dari [preview-landing.html](./preview-landing.html))
> **Peran Dokumen:** Dokumen master tunggal (*Single Source of Truth*) yang menggabungkan dan menyelaraskan seluruh riset, arsitektur CMS, sistem desain, dan spesifikasi tampilan untuk **seluruh halaman statis maupun dinamis (`[slug]`)** pada website **MTC Internasional** di atas **Astro + EmDash CMS**.

---

## 1. Peta Konsolidasi Dokumen Proyek

Dokumen ini mengonsolidasikan hasil dari seluruh file `.md` dan prototype di repositori ini:

| Sumber Dokumen | Kontribusi Utama ke `final-design.md` |
| --- | --- |
| [analisa.md](./analisa.md) | Pemetaan 13 halaman eksisting `mtcinternasional.com`, audit konten, daftar typo/copy-paste yang wajib dibersihkan, dan *content taste* (suara tunggal `"kamu"`, *Kuliah Singkat Cepat Kerja*, *Segitiga Pengaman P3MI*, dual audiens calon siswa + orang tua). |
| [structru-emdashcms.md](./structru-emdashcms.md) | Skema EmDash CMS (`settings`, 9 `collections`, 14 `blockTypes`, 3 `taxonomies`, 3 `bylines`, 3 `menus`, 2 `widgetAreas`, 2 `sections`) dan kontrak query Astro SSR + `cacheHint`. |
| [reason.md](./reason.md) | Rasional bisnis & audiens untuk arah *Swiss Editorial Hospitality* (kredibilitas orang tua + kejelasan keputusan calon siswa). |
| [DESIGN-SYSTEM.md](./DESIGN-SYSTEM.md) | Token warna resmi MTC (**`--primary: 217.5 57.8% 32.5%` / `#234783`**), skala tipografi, pipeline Astro Font API, aturan aksesibilitas WCAG AA/AAA, dan kompatibilitas EmDash Visual Editing. |
| [preview-landing.html](./preview-landing.html) | **Taste visual final yang disetujui klien** (adaptasi arsitektur visual *Les Roches*: editorial serif + grotesque sans, geometri arsitektural tajam, *color-blocking* tenang putih/abu/biru-kabut/charcoal, *dual-tier header*, *cinematic hero*, *executive footer*). |
| [AGENTS.md](../AGENTS.md) & [README.md](../README.md) | Aturan arsitektur frontend (`src/pages/`, `src/features/`, `src/components/{shared,ui,layout}/`), pengecualian template (`Byline`, `Pagination`, `PostCard`), aturan EmDash SSR (`output: "server"`), dan layout baca artikel 3 kolom di desktop. |

---

## 2. DNA Visual Final (*Approved Client Taste × Brand MTC*)

Client menyetujui **struktur, ritme, dan rasa visual *Les Roches Swiss Hospitality*** pada [preview-landing.html](./preview-landing.html), yang pada implementasi final **dipadukan dengan warna primary branding resmi MTC Internasional**:

### 2.1. Penggabungan Warna Final (Les Roches Architecture + MTC Official Primary)

Warna aksen merah crimson pada prototype diganti dengan **MTC Royal Blue** resmi (`--primary: 217.5 57.8% 32.5%` / `#234783`), sambil mempertahankan sistem permukaan arsitektural netral yang disetujui klien:

| Peran Token | Light Mode | Dark Mode | Penggunaan |
| --- | --- | --- | --- |
| **`--primary` / `--color-brand`** | `hsl(217.5 57.8% 32.5%)` (**`#234783`**) | `hsl(217.5 78% 72%)` (**`#80aaef`**) | CTA utama (`Daftar Online`), garis kicker, garis atas hover kartu, angka statistik sorotan, focus ring, monogram crest (`M`) |
| **`--color-brand-hover`** | `hsl(217.5 57.8% 25.5%)` (**`#1b3867`**) | `hsl(217.5 82% 79%)` (**`#9ebef5`**) | State hover tombol utama & tautan brand |
| **`--color-on-brand`** | `#ffffff` *(kontras 9.13:1 AAA)* | `#0a0a0a` *(kontras 8.40:1 AAA)* | Teks & ikon di atas permukaan `--color-brand` |
| **Kanvas Utama (`--color-bg`)** | `#ffffff` | `#121114` | Section editorial utama (Hero contrast, Verifikasi, Rankings, Berita, Detail Artikel) |
| **Pita Abu Arsitektural (`--surface-grey`)** | `#f2f2f2` | `#1b1a1f` | Pita kontras lembut untuk *Our Programs*, *Alumni Voices*, dan *FAQ & Contact* |
| **Pita Biru Kabut (`--surface-mist`)** | `hsl(217.5 45% 95%)` (`#ecf1f9`) | `hsl(217.5 32% 14%)` (`#182130`) | Turunan halus dari hue `217.5` untuk *European Pathway (Casa College Cyprus)* & panel *Visit Our Campus* |
| **Pita Charcoal Eksekutif (`--surface-charcoal`)** | `#2f2d32` *(teks `#f7f6f8`)* | `#1c1b1f` *(teks `#f7f6f8`)* | Top Utility Bar, Hero overlay gelap, band konversi *"Let's Get Started"*, dan Executive Footer |
| **Tinta Utama (`--color-text`)** | `#2f2d32` | `#f3f2f5` | Seluruh judul & teks utama |
| **Tinta Sekunder & Muted** | `#59565e` / `#76727c` | `#b5b2bc` / `#908c97` | Paragraf pendukung, deskripsi kartu, metadata |
| **Garis Batas (`--color-border`)** | `#e0dfe3` (kuat: `#c6c4cb`) | `#2e2c33` (kuat: `#45424d`) | Pembatas tajam antar kartu, tabel, agenda, dan accordion |

### 2.2. Tipografi Final (Terintegrasi dengan Astro Font API)
- **Heading, Display, Kutipan & Angka Peringkat (`--font-heading`):** **`Source Serif 4`** (`weights: [400, 500, 600]`, italic `400`, `fallbacks: ["Georgia", "serif"]`) — menggantikan *Suisse Works* dengan bobot heading diturunkan ke `500` (sesuai aturan humanist serif di `AGENTS.md`).
- **Body, Navigasi & UI (`--font-body`):** **`Inter`** (`weights: [400, 500, 600, 700]`, `fallbacks: ["sans-serif"]`, `preload`) — padanan *Suisse Intl*.
- **Metadata, Kicker Angka, Tanggal & Tag Teknis (`--font-mono`):** **`JetBrains Mono`** (`weights: [400, 500]`, `fallbacks: ["monospace"]`) dengan `font-variant-numeric: tabular-nums`.

### 2.3. Geometri, Elevasi & Suara Konten (*Taste Rules*)
- **Geometri Tajam Arsitektural:** Kartu, foto, panel, dan form menggunakan sudut tajam/halus minimal (`0px`–`4px`) dengan pembatas `1px solid var(--color-border)` dan garis atas aksen `3px solid var(--color-brand)` yang muncul saat hover pada kartu interaktif.
- **Kicker Khas:** Label kategori uppercase berjarak (`letter-spacing: 0.14em`) diawali garis horizontal pendek `24px × 2px` berwarna `--color-brand`.
- **Single Editorial Voice:** Seluruh copy di setiap halaman memakai sapaan **"kamu"** secara konsisten (hangat, tegas, aspirasional, namun rapi dan terpercaya untuk orang tua).
- **Catatan Penyelarasan terhadap `AGENTS.md`:** Karena klien telah menyetujui *taste* Les Roches (penggunaan pita latar `#f2f2f2` / `#ecf1f9` / `#2f2d32`, sudut arsitektural `0–4px`, dan *full-bleed hero*), seluruh override visual ditempatkan bersih di `src/styles/theme.css` + scoped CSS per modul, **tanpa melanggar** aturan arsitektur Astro/EmDash (`output: "server"`, kepemilikan folder, `<Image />`, `cacheHint`, dan 3-kolom reading view pada `/posts/[slug]`).

---

## 3. Global Shell (`src/layouts/Base.astro`)

Berlaku konsisten di **seluruh halaman & route `[slug]`**:

1. **Utility Top Bar (Charcoal `#2f2d32`):**
   - Kiri: `site_config.institution_name` • `Denpasar, Bali` • `Jalur Resmi P3MI`
   - Kanan: Tautan langsung `WA: {site_config.phone_display}` & `{site_config.email}`
2. **Sticky Main Header (`min-height: 76px`, latar translucent blur + border bawah `1px`):**
   - Kiri: Wordmark **MTC Internasional** (`M` crest persegi berwarna `--color-brand` + sublabel `HOSPITALITY & SPA BALI`, atau `settings.logo` bila diunggah)
   - Tengah: Satu `<nav aria-label="Navigasi utama">` berbasis `getMenuWithCacheHint("primary")`: `Home` (`/`), `About Us` (`/about-us`), `Program` (`/programs`), `Blog` (`/posts`), `Gallery` (`/gallery`), `Contact Us` (`/contact-us`) — halaman aktif ditandai `aria-current="page"` dengan garis bawah `2px solid var(--color-brand)` + bold weight.
   - Kanan: Ikon/LiveSearch (`⌘K`) + tombol outline `Konsultasi` (WA) + tombol solid `--color-brand` `Daftar Online` (`site_config.registration_url`).
3. **Executive Charcoal Footer (`#2f2d32`):**
   - 4 Kolom: (1) Brand & alamat lengkap Denpasar + deskripsi singkat (`widgetAreas: footer`), (2) Menu `footer_explore`, (3) Menu `footer_programs` (5 program langsung), (4) Kontak resmi (`WA`, `Email`, `Google Maps`).
   - Bottom Bar: Hak cipta dinamis `© {year} {site_config.copyright_text}` + kontrol tema `Light / Dark / System` (menggunakan `<meta name="color-scheme">` sesuai *Modern Web Guidance*).

---

## 4. Spesifikasi Lengkap Setiap Halaman & Route `[slug]`

### Ringkasan Sitemap & Pemetaan EmDash CMS

| # | Route Astro (`src/pages/`) | Jenis | Sumber Data EmDash CMS | Feature Owner (`src/features/`) |
| --- | --- | --- | --- | --- |
| 1 | `/` (`index.astro`) | Landing | `pages/home` + `site_config/main` + `programs`, `partners`, `testimonials`, `posts`, `events`, `gallery_items`, `faqs` | `src/features/home/` |
| 2 | `/about-us` (`about-us.astro`) | Statis CMS | `pages/about-us` + `site_config/main` + `programs`, `partners`, `testimonials` | `src/features/about/` |
| 3 | `/programs` (`programs/index.astro`) | Indeks | `programs` (all, `orderBy: display_order asc`) + `site_config/main` | `src/features/programs/` |
| 4 | `/programs/[slug]` (`programs/[slug].astro`) | **Dinamis `[slug]`** | `programs/{slug}` + `testimonials` (filter `program`) + `programs` (lainnya) + `site_config/main` | `src/features/programs/` |
| 5 | `/posts` (`posts/index.astro`) | Indeks | `posts` (cursor pagination) + `category` & `tag` terms | `src/features/posts/` |
| 6 | `/posts/[slug]` (`posts/[slug].astro`) | **Dinamis `[slug]`** | `posts/{slug}` + `terms` + `WidgetArea("sidebar")` + related `posts` | `src/features/posts/` |
| 7 | `/category/[slug]` (`category/[slug].astro`) | **Dinamis `[slug]`** | `category/{slug}` + `posts` (`where: { category: slug }`) | `src/features/posts/` |
| 8 | `/tag/[slug]` (`tag/[slug].astro`) | **Dinamis `[slug]`** | `tag/{slug}` + `posts` (`where: { tag: slug }`) | `src/features/posts/` |
| 9 | `/gallery` (`gallery.astro`) | Indeks + Filter | `pages/gallery` + `gallery_items` + `gallery_album` terms + `site_config/main` | `src/features/gallery/` |
| 10 | `/contact-us` (`contact-us.astro`) | Statis + Form | `pages/contact-us` + `site_config/main` + `faqs` | `src/features/contact/` |
| 11 | `/pages/[slug]` (`pages/[slug].astro`) | **Dinamis `[slug]`** | `pages/{slug}` (`sections` via `<Blocks />` atau `content` via `<PortableText />`) | Route + shared blocks |
| 12 | `/search`, `/rss.xml`, `/404` | Sistem | `search()` lintas `posts`, `programs`, `pages`, `faqs` | Route langsung |

---

### Halaman 1: `/` — Home (Landing Page Approved)
Mengikuti 100% ritme 10 section yang disetujui klien di [preview-landing.html](./preview-landing.html), di-drive oleh `pages/home` (`<Blocks />`):

| Urutan | Section / Block | Latar | Struktur & Isi Konten |
| --- | --- | --- | --- |
| 1 | `hero_banner` | Dark Cinematic Overlay | Foto kampus full-bleed, kicker *"Kuliah Singkat, Cepat Kerja"*, H1 `Source Serif 4` dua baris (*Gerbang Karir Global / Perhotelan & Spa*), dual CTA (`Daftar Online` `#234783` + `Jelajahi 5 Program`), strip 4 fakta cepat di bawah. |
| 2 | `partner_showcase` *(mode: accreditation)* | Putih `#ffffff` | Split kiri (judul serif + narasi berdiri 15 Sep 2023 & verifikasi resmi) & kanan (grid tajam 2×2: Casa College Cyprus, Tayga Group Turki, Zenz Global Montenegro, P3MI PT Dwi Citra Putra Mandiri) + baris logo mitra. |
| 3 | `program_showcase` | Abu `#f2f2f2` | Header + grid 3 kolom untuk **5 kartu program** (`Housekeeping`, `Food & Beverage Service`, `Bartending`, `Culinary`, `Spa Therapist`) lengkap dengan foto `16/10`, durasi mono, chip prospek karir, dan link ke `/programs/[slug]`. |
| 4 | `pathway_spotlight` *(bagian dari `institution_intro` / block khusus)* | Biru Kabut `#ecf1f9` | Sorotan **MTC Bali × Casa College Cyprus** (3 tahapan: *01 Training in Bali → 02 European Pathway Cyprus 60/240 ECTS → 03 Global Industry Exposure*) + foto resmi + CTA. |
| 5 | `stats_cta` + `institution_intro` | Putih `#ffffff` | 4 angka serif besar (`120+`, `3 Bln`, `4+`, `100%`) dipisah garis `1px`, diikuti split potret CEO **I Putu Miasta**, kutipan pimpinan, dan 3 kolom **Segitiga Pengaman Karir**. |
| 6 | `cta_banner` | Charcoal `#2f2d32` | Band konversi *"Let's Get Started"*: headline serif + tombol `Daftar Online Sekarang` & `WA: 0823-4249-6889`. |
| 7 | `gallery_showcase` + *Visit Campus* | Putih + Panel Biru Kabut | Watermark serif *"Life on campus"*, filter album interaktif, grid foto `4/3` tajam (8 foto), dan panel split **Visit Our Campus** dengan peta asli Denpasar. |
| 8 | `testimonial_showcase` | Abu `#f2f2f2` | 3 kartu kutipan serif editorial alumni (Bisma, Herkualianus Jahung, Ratih Juliantini) dengan avatar bulat & badge negara penempatan (`Turki`). |
| 9 | `news_showcase` + `event_showcase` | Putih `#ffffff` | 3 kartu berita terbaru (`PostCard` adaptasi editorial tajam: Casa College, Darwin, Tayga Turki) + daftar *Upcoming Events* (`Turkish Program`, `Final Interview`) dipisah garis `1px`. |
| 10 | `faq_showcase` + `contact_section` | Abu `#f2f2f2` | Split kiri: FAQ Accordion native `<details>` (4 pertanyaan inti) + kanan: Form Konsultasi bertop-border `3px solid #234783`. |

---

### Halaman 2: `/about-us` — Tentang MTC Internasional
Mempertahankan wibawa editorial Les Roches dengan fokus pada **legalitas, visi-misi yang bersih, kepemimpinan, dan ekosistem global**:

1. **Band 1 — Editorial Page Header (`page_header`, Charcoal `#2f2d32` dengan foto kampus subtle):**
   - Breadcrumb mono (`HOME / ABOUT US`), kicker `TENTANG KAMI`, H1 `Source Serif 4` *"Mitra Training Center Internasional"*, lead tentang berdiri 15 September 2023 di Pedungan, Denpasar Selatan.
2. **Band 2 — Profil Lembaga & Pimpinan (`institution_intro`, Putih `#ffffff`):**
   - Split potret CEO `I Putu Miasta` (4:5 tajam) + cerita lengkap berdirinya MTC, 4 pilar keunggulan (`01 Top Instructors`, `02 Mitra Industri Luas`, `03 Penempatan Resmi`, `04 Mahir Bahasa Asing`).
3. **Band 3 — Visi & Misi (`vision_mission`, Abu `#f2f2f2`):**
   - Split asimetris: Kiri = Panel putih bertop-border `3px solid #234783` berisi **Visi** (sudah dibersihkan dari typo *"Lembaha"* & frasa *"informasi dan teknologi"* → fokus penuh pada vokasi perhotelan, kuliner, dan spa berstandar internasional); Kanan = Daftar **Misi** bernomor mono `01`, `02`, `03` dipisah hairline.
4. **Band 4 — Ekosistem Mitra Terkategori (`partner_showcase`, Putih `#ffffff`):**
   - Seluruh entry `partners` dikelompokkan rapi berdasarkan `partner_type`: *Kampus Mitra Eropa*, *User / Grup Hotel*, *Hiring Partner*, dan *P3MI Resmi*.
5. **Band 5 — Ringkasan 5 Program (`program_showcase`, Biru Kabut `#ecf1f9`):**
   - Menampilkan 5 program dari collection `programs` yang sama dengan Home (mengakhiri inkonsistensi 4 vs 5 program) lengkap dengan tautan langsung ke `/programs/[slug]`.
6. **Band 6 — Suara Alumni (`testimonial_showcase`, Putih `#ffffff`) + Band 7 — Charcoal CTA Strip.**

---

### Halaman 3: `/programs` — Indeks Semua Program Pelatihan
Halaman direktori baru agar pengunjung mudah membandingkan seluruh jalur belajar dalam satu tempat:

1. **Band 1 — Editorial Page Header (Charcoal `#2f2d32`):**
   - Breadcrumb `HOME / PROGRAM`, H1 *"Program Pelatihan Vokasi"*, subjudul *"Kuliah singkat berbasis praktik nyata untuk menembus hotel bintang lima, resort, dan kapal pesiar."*
2. **Band 2 — Katalog 5 Program Lengkap (Abu `#f2f2f2`):**
   - Grid 3 kolom kartu tajam (`ProgramCard`), tiap kartu menampilkan foto `16/10`, nomor & durasi mono, judul serif, deskripsi singkat, 3 tag prospek karir, dan link `Pelajari program → /programs/[slug]`.
3. **Band 3 — Tabel Perbandingan Ringkas (Putih `#ffffff`):**
   - Tabel horizontal bersih (responsif scroll di mobile) membandingkan 5 program berdasarkan **Durasi**, **Fokus Praktik**, **Sertifikasi**, dan **Prospek Karir Utama**—menutup celah "tipis di detail keputusan" dari `analisa.md`.
4. **Band 4 — Jalur Pendidikan Eropa Casa College Cyprus (Biru Kabut `#ecf1f9`):**
   - Ringkasan pathway 60 ECTS & 240 ECTS bagi lulusan yang ingin lanjut kuliah internasional di Cyprus.
5. **Band 5 — Charcoal CTA *"Belum yakin pilih jurusan? Konsultasi gratis via WhatsApp."***

---

### Halaman 4: `/programs/[slug]` — Detail Program *(5 Slug Aktif)*
**Daftar Slug:** `/programs/housekeeping`, `/programs/food-and-beverage-service`, `/programs/bartending`, `/programs/culinary`, `/programs/spa-therapist`.

Struktur 100% dinamis dari collection `programs` (mustahil terjadi lagi salah salin-tempel judul/prospek karir antar jurusan!):

1. **Band 1 — Program Hero Split (Charcoal `#2f2d32`):**
   - Kiri: Breadcrumb (`HOME / PROGRAM / {title}`), kicker `{eyebrow}`, H1 `Source Serif 4` `{program.data.title}`, ringkasan `{short_description}`, 2 CTA (`Daftar Program Ini` → `registration_url || site_config.registration_url`, `Tanya via WA`).
   - Kanan: Foto utama `{featured_image}` (`4/3` tajam, `priority`).
   - Bawah Hero: **4 Key-Fact Strip** (`Durasi`, `Metode Belajar`, `Sertifikasi`, `Target Industri / Negara`).
2. **Band 2 — Deskripsi Program & Sticky Info Card (Putih `#ffffff`):**
   - Split 2 kolom (`1.35fr : 0.65fr`):
     - Kiri: Isi lengkap `{program.data.description}` dirender via `<PortableText />` dalam `.prose` + daftar **Persyaratan Pendaftaran** (`requirements`).
     - Kanan (*Sticky Sidebar Panel* bertop-border `3px solid #234783`): Ringkasan durasi, lokasi kampus Denpasar, info legalitas P3MI, tombol `Daftar Online`, dan tombol `Konsultasi WA`.
3. **Band 3 — Fokus Materi & Kurikulum Praktik (Abu `#f2f2f2`):**
   - Grid 2 atau 3 kolom dari `curriculum_highlights` bernomor mono (`01`..`06`) yang merinci praktik apa saja yang akan dipelajari siswa di laboratorium kampus.
4. **Band 4 — Prospek Karir & Lingkungan Kerja (Biru Kabut `#ecf1f9`):**
   - Kartu/daftar posisi karir dari `career_prospects` (contoh F&B Service: *Waiter/Waitress, Banquet Server, Barista, F&B Captain/Supervisor* — bukan lagi *Housekeeping*!) + paragraf `career_summary` (hotel bintang 5, resort, kapal pesiar, luar negeri).
5. **Band 5 — Galeri Praktik Khusus Program (Putih `#ffffff`):**
   - Grid foto `4/3` tajam dari `program.data.gallery` lengkap dengan caption & `alt` deskriptif.
6. **Band 6 — Testimoni Alumni Program Terkait (Abu `#f2f2f2`):**
   - Query `testimonials` dengan filter `where: { program: program.data.id }` (fallback otomatis ke testimoni `is_featured` bila alumni jurusan tersebut belum terisi).
7. **Band 7 — Jelajahi Program Lainnya (Putih `#ffffff`):**
   - 3–4 kartu mini program lain agar pengunjung bisa berpindah jurusan dengan mulus + **Charcoal CTA Band**.

---

### Halaman 5: `/posts` — Indeks Berita & Artikel (Newsroom)
1. **Band 1 — Newsroom Header (Putih `#ffffff`, border bawah tegas):**
   - Breadcrumb `HOME / BLOG`, kicker `MTC EVENT & NEWS`, H1 `Source Serif 4` *"Berita, Verifikasi & Kemitraan Global"*.
   - Baris **Filter Kategori** (dari `getTaxonomyTermsWithCacheHint("category")`): `Semua`, `Kemitraan Global`, `Seleksi & Penempatan`, `Kunjungan Resmi`, `Berita Kampus`.
2. **Band 2 — Featured Article Split Card (Abu `#f2f2f2`):**
   - Artikel sorotan terbaru (seperti *MTC Bali × Casa College Cyprus*) memakai `PostCard variant="feature"` dengan foto `4/3` tajam, tanggal mono, judul serif besar, cuplikan 3 baris, dan `Baca selengkapnya →`.
3. **Band 3 — Arsip Artikel & Sidebar (Putih `#ffffff`):**
   - Daftar artikel terbaru (`PostCard variant="card"` atau `"row"`) dengan **cursor pagination** (`Pagination.astro`), dipadu sidebar `<WidgetArea name="sidebar" />` (Search, Kategori, Tag Populer, Artikel Terbaru, & blok CTA Konsultasi).

---

### Halaman 6: `/posts/[slug]` — Detail Artikel Berita *(4 Artikel Aktif + Baru)*
Mempertahankan **3-Column Reading View di Desktop (`>= 1100px`)** sesuai aturan wajib `AGENTS.md`, diselaraskan dengan tipografi `Source Serif 4` + warna `#234783`:

1. **Band 1 — Article Header (Putih `#ffffff`):**
   - Breadcrumb (`HOME / BLOG / {category}`), chip kategori & negara terkait (`partner_country`), H1 `Source Serif 4` berukuran display (`max-width: 26ch`), paragraf `excerpt` pembuka, metadata (`Byline.astro` + tanggal publikasi + estimasi baca), dan `featured_image` (`16/10` tajam, `priority`).
2. **Band 2 — 3-Column Editorial Reading Layout (Putih `#ffffff`, kolaps 1 kolom di `< 1100px`):**
   - **Kolom Kiri (`180px` Meta Rail):** Kredit `Byline.astro`, tanggal publikasi, estimasi waktu baca, lokasi liputan, dan tombol salin tautan / bagikan.
   - **Kolom Tengah (`680px` `.prose`):** Isi artikel `<PortableText value={post.data.content} />` — mendukung penyisipan reusable `sections` EmDash (`cta-daftar-online` & `disclaimer-international-pathway` untuk artikel seperti Casa College Cyprus).
   - **Kolom Kanan (`200px` Gutter Rail):** Daftar Isi otomatis (*Table of Contents* dari heading `h2`/`h3`) + `<WidgetArea name="sidebar" />`.
3. **Band 3 — Tag & Artikel Terkait (Abu `#f2f2f2`):**
   - Daftar tag menuju `/tag/[slug]` + 3 kartu artikel terkait (`PostCard variant="card"`).
   - *Komentar:* `commentsEnabled: false` secara default (sesuai aturan `AGENTS.md` agar tidak terbuka tanpa moderasi; bisa diaktifkan kapan saja bersama alur moderasi di `/_emdash/admin`).

---

### Halaman 7: `/category/[slug]` & `/tag/[slug]` — Arsip Taksonomi
- **Band 1 — Taxonomy Archive Header (Abu `#f2f2f2`):** Breadcrumb (`HOME / BLOG / KATEGORI` atau `TAG`), kicker mono (`CATEGORY` / `TAG`), H1 `Source Serif 4` `{term.label}`, dan jumlah artikel.
- **Band 2 — Grid Artikel (Putih `#ffffff`):** Grid 3 kolom `PostCard variant="card"` + `Pagination.astro` + Empty State terarah bila term belum memiliki artikel.

---

### Halaman 8: `/gallery` — Galeri Dokumentasi Kampus
1. **Band 1 — Editorial Header (Putih `#ffffff`):**
   - Watermark serif biru kabut *"Life on campus"*, breadcrumb `HOME / GALLERY`, H1 *"Galeri Dokumentasi Kampus"*.
   - Baris tombol filter album berbasis `getTaxonomyTermsWithCacheHint("gallery_album")` (terhubung ke query URL `?album=...` agar bisa dibagikan langsung!).
2. **Band 2 — Grid Foto Dokumentasi (Abu `#f2f2f2`):**
   - Grid 4 kolom desktop / 2 kolom mobile (`aspect-ratio: 4/3`, sudut tajam) dari `gallery_items`, lengkap dengan judul, caption, dan chip program terkait.
   - Mendukung klik foto untuk membuka pratinjau besar berbasis elemen native `<dialog>` (ringan, aksesibel, `Esc` untuk tutup).
3. **Band 3 — Visit Our Campus Panel (Biru Kabut `#ecf1f9`):** Peta kampus Denpasar & ajakan kunjungan langsung.

---

### Halaman 9: `/contact-us` — Kontak, Lokasi & FAQ
1. **Band 1 — Editorial Page Header (Charcoal `#2f2d32`):**
   - Breadcrumb `HOME / CONTACT US`, kicker `COME & JOIN US`, H1 *"Rancang Masa Depan Karir Global Kamu"*, subjudul hangat ajakan konsultasi.
2. **Band 2 — Info Kontak & Form Konsultasi (Putih `#ffffff`):**
   - Split 2 kolom:
     - **Kiri:** Daftar info kontak tunggal dari `site_config/main` (Alamat Pedungan Denpasar Selatan, WhatsApp resmi `0823-4249-6889`, Email `info@mtcinternasional.com`, Jam Operasional) + link langsung `Daftar Online`.
     - **Kanan:** Kartu formulir konsultasi bertop-border `3px solid #234783` (Nama Depan, Nama Belakang, WhatsApp, Email, Program Pilihan, Pesan) terhubung ke endpoint server Astro `src/pages/api/contact.ts`.
3. **Band 3 — Peta Kampus Denpasar (Biru Kabut `#ecf1f9`):**
   - Embed Google Maps kampus Denpasar dari `site_config.maps_embed_url` (menggantikan *London Eye*) + tombol buka Google Maps.
4. **Band 4 — FAQ Lengkap per Topik (Abu `#f2f2f2`):**
   - Seluruh entry `faqs` dikelompokkan berdasarkan `topic` (`Pendaftaran`, `Program`, `Penempatan Luar Negeri`, `Biaya & Durasi`, `Legalitas P3MI`) menggunakan native `<details>` accordion.

---

### Halaman 10–11: `/pages/[slug]`, `/search`, `/rss.xml`, & `/404`
- **`/pages/[slug]` (Halaman CMS Fleksibel):** Jika entry memiliki `sections` (`blocks`), render penuh dengan `<Blocks />`; jika hanya memiliki `content` (`portableText`), render dengan Editorial Header + kolom baca `.prose` `680px` (cocok untuk *Alur Pendaftaran*, *Kebijakan Privasi*, *Syarat & Ketentuan*).
- **`/search` (Pencarian Terpadu):** Pencarian lintas `["posts", "programs", "pages", "faqs"]` dengan badge jenis koleksi mono (`PROGRAM`, `POST`, `FAQ`, `PAGE`) dan highlight `<mark>` menggunakan turunan warna `#234783`.
- **`/rss.xml`:** Feed XML resmi berita MTC Internasional menggunakan identitas `settings.title` & `posts` terbaru.
- **`/404`:** Halaman tidak ditemukan bergaya *Swiss Editorial* dengan nomor `404` besar `Source Serif 4` berwarna `#234783` dan 3 tautan cepat (`Kembali ke Beranda`, `Lihat 5 Program`, `Hubungi WhatsApp`).

---

## 5. Peta Kepemilikan Frontend & Shared Components (Mengacu ke `AGENTS.md`)

Agar implementasi Astro tetap bersih dan bebas pelanggaran impor:

| Path | Isi & Kepemilikan |
| --- | --- |
| `src/styles/theme.css` | Satu-satunya tempat override token warna (`--primary: 217.5 57.8% 32.5%` → `--color-brand`), permukaan pita (`--surface-grey`, `--surface-mist`, `--surface-charcoal`), `--font-heading`, dan geometri arsitektural. |
| `src/layouts/Base.astro` | Global Shell (Utility Top Bar, Sticky Header, Footer Charcoal, `<EmDashHead />`, theme switcher `<meta name="color-scheme">`). |
| `src/components/shared/ProgramCard/index.astro` | Dipakai oleh **3 fitur** (`home`, `about`, `programs`). |
| `src/components/shared/TestimonialCard/index.astro` | Dipakai oleh **3 fitur** (`home`, `about`, `programs`). |
| `src/components/shared/PartnerGrid/index.astro` | Dipakai oleh **2+ fitur** (`home`, `about` — mulai di `home` lalu promosikan ke `shared/` bila dipakai 3 fitur). |
| `src/components/shared/FaqAccordion/index.astro` | Native `<details>` accordion (dipakai di `home`, `contact`, dan opsional `programs`). |
| `src/components/shared/CtaBanner/index.astro` | Charcoal conversion band *"Let's Get Started"* (dipakai di `home`, `about`, `programs`). |
| `src/components/{Byline,Pagination,PostCard}.astro` | Pengecualian template eksisting — dipakai ulang untuk seluruh fitur `posts`. |
| `src/features/home/` | `HomeLandingModule/index.astro` + private block renderers (`HeroBanner`, `StatsLeadership`, `PathwaySpotlight`, `EventList`, `CampusVisit`). |
| `src/features/about/` | `AboutModule/index.astro` + private `VisionMissionSection`. |
| `src/features/programs/` | `ProgramListModule/index.astro` (dengan tabel perbandingan) & `ProgramDetailModule/index.astro` (hero, sticky card, kurikulum, prospek karir, galeri program). |
| `src/features/posts/` | `PostsArchiveModule/index.astro` & `PostDetailModule/index.astro` (menjaga 3-kolom reading view). |
| `src/features/gallery/` | `GalleryModule/index.astro` + album filter + native `<dialog>` lightbox. |
| `src/features/contact/` | `ContactModule/index.astro` + `ContactForm.astro`. |

---

## 6. Checklist Kesiapan Sebelum Mulai Implementasi Kode

Sebelum mengeksekusi kode di repositori ini, pastikan 4 hal singkat berikut sudah terkonfirmasi:

1. **Data Baku `site_config`:**
   - Ejaan nama CEO: `I Putu Miasta` *(atau `I Putu Miasa`?)*
   - Nomor WA/Telepon tunggal: `0823-4249-6889`
   - URL final tombol `Daftar Online` (Google Form resmi / portal baru yang aktif — bukan `mymtc.mtcinternasional.com/register` yang `404`)
   - Link media sosial resmi aktif (Instagram, TikTok, Facebook)
2. **Aset Media (`$media` di `seed/seed.json`):** Apakah foto-foto awal diambil dari aset eksisting `mtcinternasional.com` (diunduh ke `./uploads` saat seed berjalan) atau ada folder foto resolusi tinggi baru dari klien?
3. **Urutan Eksekusi Implementasi (Bertahap & Terverifikasi):**
   - **Tahap 1 — CMS & Tema:** Update `seed/seed.json` (9 collections, `blockTypes`, 5 programs, 4 berita bersih, testimoni, mitra, FAQ, menus, settings) + `astro.config.mjs` (tambah `Source Serif 4`) + `src/styles/theme.css` (`--primary: 217.5 57.8% 32.5%`). Bootstrap DB lokal & jalankan `npx emdash types`.
   - **Tahap 2 — Shell & Landing Page (`/`):** Update `Base.astro` + bangun `src/features/home/` & shared components.
   - **Tahap 3 — Halaman Utama & Dinamis (`[slug]`):** Bangun `/about-us`, `/programs`, `/programs/[slug]`, `/gallery`, `/contact-us`, `/pages/[slug]`, serta selaraskan `/posts`, `/posts/[slug]`, `/category/[slug]`, `/tag/[slug]`, `/search`, `/404`.
   - **Tahap 4 — Quality Gate:** `bun run typecheck`, uji Light & Dark mode, Desktop (`>= 1200px`) & Mobile (`~375px`), aksesibilitas keyboard, empty states, `404`, dan EmDash Visual Editing di `/_emdash/admin`.
