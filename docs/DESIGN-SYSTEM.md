# Design System — MTC Internasional (*Swiss Editorial Hospitality*)

> Panduan visual untuk `mtc-emdash`. Lihat [struktur frontend](./FRONTEND-STRUCTURE.md) untuk penempatan komponen dan [aturan proyek](../AGENTS.md) untuk batas tanggung jawabnya.
> Untuk mengubah CSS, mulai dari [peta file dan urutan import](#2-arsitektur-lapisan-css--styling).

---

## 1. Identitas Visual & Prinsip Desain

**Arah Desain:** *Swiss Editorial Hospitality* — memadukan ketenangan dan kewibawaan institusi perhotelan Swiss (*EHL*, *Les Roches*) dengan presisi *framed editorial grid* bawaan EmDash (`.frame`, `.band`, hairline rails, kanvas netral, kartu putih berbingkai halus, dan tipografi **Inter + JetBrains Mono**).

### 5 Prinsip Inti
1. **Tenang, Presisi, Berwibawa (*Editorial Poise*):** Kepercayaan orang tua dan calon siswa dibangun lewat struktur yang rapi, ruang napas lega, dan bukti nyata—bukan lewat warna mencolok atau banner promosi agresif.
2. **Satu Frame dari Atas sampai Bawah (*Unbroken Frame*):** Setiap section berdiri di dalam `.band` + `.frame` agar dua garis rail vertikal dan titik *crosshair* di tiap batas section selalu sejajar.
3. **Netral sebagai Panggung, Foto & Data sebagai Bintang:** Kanvas *off-white* dan kartu putih membiarkan foto praktik asli mahasiswa Bali dan logo mitra global tampil jujur, tajam, dan terhormat.
4. **Satu Warna Brand, Tanpa Aksen Kedua:** Seluruh identitas warna dikendalikan melalui satu kelompok token `--color-brand` (`light-dark()`) di `src/styles/theme.css`.
5. **Native-First & CMS-Resilient:** Mengutamakan HTML semantik (`<details>`, `<nav>`, `<article>`) dan komponen Astro tanpa JS berat, serta tetap rapi meski konten berubah-ubah panjangnya dari `/_emdash/admin`.

### Aturan Tegas (*Do & Don't* sesuai `AGENTS.md`)
- **DO:** Bungkus setiap section baru dengan `<section class="band section"><div class="frame">...</div></section>`.
- **DO:** Override token visual hanya di `src/styles/theme.css` menggunakan `light-dark(<light>, <dark>)`.
- **DO:** Gunakan Tailwind CSS 3 dengan prefix `tw-` untuk layout/spacing sederhana, menggunakan token CSS (`tw-gap-[var(--spacing-6)]`) agar tidak menduplikasi nilai desain.
- **DO:** Render semua gambar CMS melalui `<Image image={...} />` dari `"emdash/ui"`.
- **DON'T:** Jangan menambah warna aksen kedua atau background section berwarna-warni.
- **DON'T:** Jangan mengganti **Inter** dengan font display sensasional (Bebas, Anton, dsb.).
- **DON'T:** Jangan mengedit `src/styles/tokens.css` atau `src/layouts/Base.astro` untuk sekadar retheme.
- **DON'T:** Jangan memakai `@apply` di scoped `<style>` Astro dan jangan mengaktifkan Tailwind Preflight (`corePlugins: { preflight: false }`).
- **DON'T:** Jangan meruntuhkan layout artikel 3 kolom di desktop (`>= 1100px`).

---

## 2. Arsitektur Lapisan CSS & Styling

[Base.astro](../src/layouts/Base.astro) memuat empat file global dalam urutan berikut.

1. [tokens.css](../src/styles/tokens.css) menetapkan nilai awal token dalam `@layer base`.
2. [theme.css](../src/styles/theme.css) menimpa token untuk tema MTC di luar layer.
3. [design-system.css](../src/styles/design-system.css) mengatur urutan `@import` untuk CSS global. Simpan deklarasi di file sesuai tanggung jawabnya.
4. [tailwind.css](../src/styles/tailwind.css) menjadi satu-satunya file yang diproses Tailwind oleh [PostCSS](../postcss.config.mjs). Pertahankan lokasinya, prefix `tw-`, dan Preflight yang dinonaktifkan.

Route atau modul yang merender rich text mengimpor [prose.css](../src/styles/prose.css) dan membungkus konten dengan `.prose`. File ini memuat tipografi dasar dan penyesuaian khusus blok EmDash.

### Memilih file untuk perubahan CSS

Semua lokasi dalam tabel relatif terhadap `src/styles/`.

| File | Tanggung jawab |
| --- | --- |
| [base/reset.css](../src/styles/base/reset.css) | Reset elemen HTML, aturan dasar dokumen, dan jarak target tautan dari header |
| [base/layout.css](../src/styles/base/layout.css) | Lebar konten, section, permukaan, dan tampilan saat data kosong |
| [base/typography.css](../src/styles/base/typography.css) | Heading, paragraf, tautan dasar, dan label seperti `.eyebrow` |
| [components/section-header.css](../src/styles/components/section-header.css) | Intro halaman dan judul section |
| [components/buttons.css](../src/styles/components/buttons.css) | Tombol, tautan aksi, chip, dan kontrol filter |
| [components/cards.css](../src/styles/components/cards.css) | Kartu, badge, dan bingkai media |
| [utilities/grid.css](../src/styles/utilities/grid.css) | Grid responsif, termasuk `.post-grid` dan `.mtc-bento-5` |
| [utilities/accessibility.css](../src/styles/utilities/accessibility.css) | Fokus keyboard, skip link, teks pembaca layar, dan visibilitas konten saat diedit |
| [utilities/animation.css](../src/styles/utilities/animation.css) | Animasi saat scroll dan aturan global untuk preferensi pengurangan gerak |

### Menjaga tampilan saat memindahkan aturan

- Pertahankan `@layer base` pada aturan dasar. Pada deklarasi normal, aturan di luar layer lebih kuat daripada aturan dalam layer. File di folder yang sama dapat memuat keduanya.
- Jika hanya satu komponen yang menghasilkan markup, letakkan CSS di `<style>` komponen itu, termasuk aturan responsif dan state interaktifnya. [FaqAccordion](../src/features/home/components/FaqAccordion/index.astro) tetap memiliki CSS sendiri meskipun tampil di beranda dan kontak. Gunakan `:global()` di bawah selector lokal untuk isi yang dirender komponen anak, seperti paragraf Portable Text.
- [ContactForm](../src/features/contact/components/ContactModule/ContactForm.astro) memiliki aturan field dan grid formulir sendiri. Jangan mengimpor ulang CSS khusus komponen lewat layout.
- Setelah memindahkan aturan, jalankan `bun run verify` dan `bun run build`. Bandingkan tampilan sebelum dan sesudah pada desktop dan ponsel. Periksa fokus keyboard, perubahan state, dan breakpoint yang terpengaruh.

---

## 3. Sistem Warna

Semua token warna menggunakan fungsi CSS `light-dark(<light>, <dark>)` sehingga mode terang, mode gelap, dan preferensi sistem (*System*) otomatis konsisten tanpa stylesheet gelap terpisah.

### 3.1. Skala Netral Bawaan (`tokens.css` — Jangan Diubah)

| Token | Light Mode | Dark Mode | Peran Penggunaan |
| --- | --- | --- | --- |
| `--color-bg` | `#fafafa` | `#0a0a0a` | Kanvas halaman utama |
| `--color-surface` | `#ffffff` | `#141414` | Kartu, panel, input, dropdown, tombol ghost |
| `--color-fill` | `#f2f2f2` | `#1f1f1f` | Latar placeholder media, hover nav, switcher, kode |
| `--color-fill-strong` | `#e8e8e8` | `#2a2a2a` | Highlight pencarian, hover fill kuat |
| `--color-text` | `#171717` | `#ededed` | Judul, teks utama, ikon aktif |
| `--color-text-secondary` | `#525252` | `#a3a3a3` | Paragraf pendukung, deskripsi kartu, tautan footer |
| `--color-muted` | `#6b6b6b` | `#8f8f8f` | Label `.eyebrow`, tanggal, metadata, caption |
| `--color-border` | `#e5e5e5` | `#262626` | Hairline rails, garis batas `.band`, border input |
| `--color-border-subtle` | `#efefef` | `#1c1c1c` | Garis pemisah tipis di dalam kartu |
| `--color-border-strong` | `#d4d4d4` | `#3a3a3a` | Crosshairs pada rail, hover border input/chip |
| `--color-ring` | `rgb(0 0 0 / 0.07)` | `rgb(255 255 255 / 0.09)` | Ring 1px luar kartu |
| `--color-media-outline` | `rgb(0 0 0 / 0.1)` | `rgb(255 255 255 / 0.1)` | Outline inset 1px di sekeliling foto |

### 3.2. Warna Branding Resmi & Token Aksen Tunggal (`--primary` → `--color-brand` di `src/styles/theme.css`)

Warna primary resmi branding **MTC Internasional** ditetapkan menggunakan triplet HSL:
- **`--primary: 217.5 57.8% 32.5%;`** (`hsl(217.5 57.8% 32.5%)` / **`#234783`** / `rgb(35, 71, 131)` — *MTC Royal Blue*).

Mengacu pada `AGENTS.md`, seluruh identitas warna di EmDash digerakkan melalui satu grup token `--color-brand` dengan `light-dark()` di `src/styles/theme.css` (**ketiga token `--color-brand`, `--color-brand-hover`, dan `--color-on-brand` wajib diset bersamaan**, plus fallback untuk browser tanpa `light-dark()`):

| Token | Light Mode | Dark Mode (Hue `217.5` selaras) | Kontras WCAG |
| --- | --- | --- | --- |
| `--primary` *(source brand token)* | `217.5 57.8% 32.5%` (`#234783`) | `217.5 78% 72%` (`#80aaef`) | — |
| `--color-brand` | `hsl(217.5 57.8% 32.5%)` (`#234783`) | `hsl(217.5 78% 72%)` (`#80aaef`) | Light vs `#ffffff`: **9.13:1 (AAA)** • vs `#fafafa`: **8.75:1 (AAA)**; Dark vs `#0a0a0a`: **8.40:1 (AAA)** • vs `#141414`: **7.82:1 (AAA)** |
| `--color-brand-hover` | `hsl(217.5 57.8% 25.5%)` (`#1b3867`) | `hsl(217.5 82% 79%)` (`#9ebef5`) | Light vs `#ffffff`: **11.61:1 (AAA)** |
| `--color-on-brand` | `#ffffff` | `#0a0a0a` | Seluruh tombol `.btn` & badge aktif lolos AAA |

```css
/* src/styles/theme.css */
:root {
	/* Brand primary resmi MTC Internasional (HSL triplet) */
	--primary: 217.5 57.8% 32.5%;
	--primary-hover: 217.5 57.8% 25.5%;
	--primary-dark: 217.5 78% 72%;
	--primary-dark-hover: 217.5 82% 79%;

	/* Integrasi ke token EmDash */
	--color-brand: light-dark(hsl(var(--primary)), hsl(var(--primary-dark)));
	--color-brand-hover: light-dark(hsl(var(--primary-hover)), hsl(var(--primary-dark-hover)));
	--color-on-brand: light-dark(#ffffff, #0a0a0a);
}

@supports not (color: light-dark(#000, #fff)) {
	:root {
		--color-brand: hsl(217.5 57.8% 32.5%);
		--color-brand-hover: hsl(217.5 57.8% 25.5%);
		--color-on-brand: #ffffff;
	}
}
```

- **Area Pemakaian `--color-brand`:** Tombol utama `.btn` (`Daftar Online`), tautan inline, garis aksen/hover kartu, focus ring (`:focus-visible`, `--color-brand-ring`), angka sorotan, dan monogram brand fallback.
- **Aturan Penggunaan:** Jangan menambahkan warna aksen kedua di luar turunan hue `217.5` ini (sesuai aturan single-brand accent di `AGENTS.md`).

---

## 4. Sistem Tipografi

### 4.1. Keluarga Font & Pipeline (`astro.config.mjs` & `Base.astro`)
- **Utama & Judul (`--font-body`, `--font-heading`):** `Inter` (`weights: [400, 500, 600, 700]`, `fallbacks: ["sans-serif"]`) — bersih, netral, tinggi keterbacaan pada layar desktop & mobile. Dimuat dengan `<Font cssVariable="--font-body" preload />` di `src/layouts/Base.astro`.
- **Label, Meta & Kode (`--font-mono`):** `JetBrains Mono` (`weights: [400, 500]`, `fallbacks: ["monospace"]`) — dipakai khusus untuk `.eyebrow`, indeks angka langkah (`01`, `02`), durasi/chip meta teknis, tanggal agenda, dan shortcut `⌘K`. Dimuat dengan `<Font cssVariable="--font-mono" />` di `src/layouts/Base.astro`.
- **Pipeline Pemuatan:** Webfont dikonfigurasi melalui Astro Font API (`fontProviders.google()`) pada blok `fonts:` di `astro.config.mjs` (bukan `<link>` Google Fonts manual di `Base.astro`).

### 4.2. Aturan Penggantian & Kustomisasi Font (Mengacu ke `AGENTS.md`)
- **Larangan:** Jangan mengganti `Inter` dengan display sans sensasional (*Bebas, Anton*, dsb.)—hierarki judul harus bertumpu pada ukuran dan bobot.
- **Ganti Font Body (Sans):** Ubah properti `name:` pada entri `cssVariable: "--font-body"` di `astro.config.mjs`. Alternatif yang direkomendasikan: `Geist`, `IBM Plex Sans`, `Söhne` (jika berlisensi), atau `Public Sans`.
- **Gunakan Humanist Serif (Opsional — mis. nuansa editorial *Source Serif*, *Crimson Pro*, atau *Lora*):**
  - Jika hanya untuk judul tanpa mengubah pipeline body: override `--font-heading` di `src/styles/theme.css` dan **turunkan `--font-weight-heading` serta `--font-weight-display`** dari default `600` (mis. `500`) agar judul tetap halus dan tidak terlalu tebal.
  - Jika serif juga dipakai untuk teks body: ganti `--font-body` di `astro.config.mjs` **dan wajib naikkan `--font-size-base` ke `1.0625rem`** di `src/styles/theme.css` demi keterbacaan.

### 4.3. Skala Tipografi & Penggunaan

| Role | Token / Kelas | Ukuran | Weight | Line Height | Tracking | Penggunaan di MTC |
| --- | --- | --- | --- | --- | --- | --- |
| **Page / Hero Display** | `h1`, `.intro__title` | `--font-size-display` (`clamp(2.25rem, 1.6rem + 2.6vw, 3.5rem)`) | `600` (`--font-weight-display`) | `1.05`–`1.1` | `-0.035em` (`--tracking-tight`) | Judul Hero (`MTC Internasional`), Judul halaman About/Program/Contact |
| **Hero Subtitle** | `.intro__subtitle` | `--font-size-display` | `600` | `1.05` | `-0.035em` | Subjudul redup (`--color-muted`) tepat di bawah H1 bila dibutuhkan |
| **Section Heading** | `h2`, `.section-head__title` | `--font-size-2xl` (`1.5rem`) atau `--font-size-3xl` (`2rem`) | `600` (`--font-weight-heading`) | `1.2`–`1.3` | `-0.02em` (`--tracking-snug`) | Judul tiap `.band` (`Program Kami`, `Mereka Telah Membuktikan`) |
| **Card / Feature Title** | `h3` | `--font-size-lg` (`1.125rem`) – `--font-size-xl` (`1.25rem`) | `600` | `1.3` (`--leading-snug`) | `-0.02em` | Nama program (`Housekeeping`), judul berita, nama agenda |
| **Lead / Editorial Quote** | `.intro__lead` | `--font-size-lg` (`1.125rem`) | `400` | `1.5`–`1.7` | normal | Paragraf pembuka hero/section & kutipan testimoni utama |
| **Body / Artikel** | `body` / `.prose` | `--font-size-base` (`1rem`) / `.prose`: `1.125rem` (`1.0625rem` mobile) | `400` | `1.5` / `.prose`: `1.75` | normal | Deskripsi program, isi artikel berita, jawaban FAQ |
| **UI / Secondary Copy** | — | `--font-size-sm` (`0.875rem`) | `400` / `500` | `1.5` | normal | Deskripsi kartu, navigasi, tombol `.btn`, link footer |
| **Eyebrow / Mono Label** | `.eyebrow` | `--font-size-label` (`0.75rem`) | `500` | `1.3` | `0.08em` (`--tracking-wider`), `uppercase` | Label atas section (`KULIAH SINGKAT, CEPAT KERJA`), nomor urutan, status |
| **Meta / Chip** | `.chip`, `.post__meta` | `--font-size-xs` (`0.8125rem`) | `500` | `1.375rem` | normal | Tanggal, durasi program, tag negara penempatan, estimasi baca |

### 4.4. Aturan Tipografi Tambahan
- **Angka Tabular:** Terapkan `font-variant-numeric: tabular-nums` pada angka statistik (`120+`), tanggal agenda (`20 Jan 2026`), nomor urutan (`01`–`04`), dan nomor telepon.
- **Panjang Baris Baca:** Batasi paragraf pengantar pada `max-width: 60ch`, judul display pada `max-width: 22ch`, dan badan artikel `.prose` pada `--content-width` (`680px`).
- **Konsistensi Suara Teks (*Content Voice Guardrail*):** Seluruh copy UI dan konten CMS menggunakan sapaan **"kamu"** secara konsisten (menghilangkan pencampuran *"kamu"* vs *"Anda"* dari website lama).

---

## 5. Sistem Layout, Frame, Spacing & Breakpoint

### 5.1. Geometri Frame & Band
- `--wide-width: 1200px` — lebar maksimal frame termasuk dua garis rail.
- `--frame-margin: clamp(0.75rem, 3vw, 2rem)` — ruang luar dari tepi viewport ke garis rail.
- `--frame-padding: clamp(1rem, 3vw, 2rem)` — jarak aman dalam dari garis rail ke konten.
- `--frame-width: min(100% - 2 * var(--frame-margin), var(--wide-width))`.
- `--nav-height: 64px` — tinggi minimum sticky header (diukur dinamis ke `--header-height`).
- **Artikel 3 Kolom (Desktop `>= 1100px`):** `--meta-col-width: 180px` (kiri) + `--content-width: 680px` (tengah) + `--gutter-width: 200px` (kanan: TOC & widgets).

### 5.2. Ritme Vertikal & Skala Spacing
- **Header Halaman (`.intro`):** `padding-block: clamp(3rem, 2rem + 4vw, 5.5rem)` atas, `clamp(2.5rem, 1.75rem + 2.5vw, 3.5rem)` bawah.
- **Section Standar (`.section`):** `padding-block: clamp(2.5rem, 1.75rem + 2.5vw, 4rem)`.
- **Section Kompak (contoh: Trust Strip Mitra):** `padding-block: var(--spacing-8)` (`2rem`) agar langsung terlihat dekat dengan Hero.
- **Skala Token Spacing:**
  - Mikro: `--spacing-1` (`4px`), `--spacing-2` (`8px`), `--spacing-3` (`12px`)
  - Komponen: `--spacing-4` (`16px`), `--spacing-5` (`20px`), `--spacing-6` (`24px`) — standar jarak antar kartu grid (`.post-grid` gap `24px`)
  - Antar Grup / Kolom: `--spacing-8` (`32px`), `--spacing-10` (`40px`), `--spacing-12` (`48px`)
  - Makro Section: `--spacing-16` (`64px`), `--spacing-20` (`80px`), `--spacing-24` (`96px`)

### 5.3. Breakpoint Standar

| Breakpoint | Perilaku Layout |
| --- | --- |
| `> 1100px` | Desktop penuh: frame 1200px, artikel 3 kolom aktif, grid 3 kolom untuk kartu program/berita/galeri, hero split 2 kolom |
| `<= 1100px` | Halaman detail artikel kolaps menjadi 1 kolom (TOC tersembunyi, sidebar widget pindah ke bawah artikel) |
| `<= 900px` | Split card (`.post--feature`, Hero split, Profil CEO split) menumpuk menjadi 1 kolom; Footer menjadi 2 kolom |
| `<= 720px` | `.section-head` & header aksi menyusun ulang sejajar kiri bila sempit |
| `<= 640px` | Header tidak lagi sticky (atau menjadi 2 baris: brand+aksi di atas, nav di bawah), LiveSearch inline diganti tombol ikon `/search`, `.prose` menjadi `1.0625rem` |
| `<= 560px` | Footer menjadi 1 kolom; kartu row mengecilkan thumbnail menjadi rasio `1/1` (`6rem`) |

---

## 6. Geometri, Elevasi, Motion & Aturan Media

### 6.1. Formula *Concentric Radius* (Wajib Dijaga pada Semua Kartu)
Sudut dalam media dan sudut luar kartu selalu sepusat:
$$\text{Radius Kartu} = \text{Radius Media} + \text{Card Padding} \quad (18\text{px} = 12\text{px} + 6\text{px})$$

| Token | Nilai | Penggunaan |
| --- | --- | --- |
| `--radius-sm` | `6px` | Badge kbd, kontrol kecil, inline code |
| `--radius` | `8px` | Input teks, textarea, brand mark, hasil search |
| `--radius-lg` | `12px` | Gambar/media di dalam kartu, peta embed, video, galeri |
| `--radius-xl` | `18px` | Kartu utama (Program, Berita, Testimoni, Panel Kontak) |
| `--radius-full` | `999px` | Tombol `.btn`, `.chip`, `.icon-btn`, pill navigasi aktif |
| `--card-padding` | `6px` | Jarak inset antara tepi kartu dan bingkai foto |

### 6.2. Elevasi (Shadow + Hairline Ring)
- `--shadow-sm`: tombol ghost, tombol tema aktif, nav item aktif.
- `--shadow-card`: seluruh kartu istirahat (1px `--color-ring` + bayangan lembut berlapis).
- `--shadow-card-hover`: kartu interaktif saat hover (kartu program, kartu berita).
- `--shadow-lg`: dropdown hasil LiveSearch & popover.

### 6.3. Motion & Interaksi
- Kurva tunggal: `--ease-out: cubic-bezier(0.2, 0, 0, 1)`.
- Durasi: `--transition-fast: 150ms` (warna, border, tombol `active: scale(0.96)`, panah `.arrow-link` geser `2px`), `--transition-base: 250ms` (shadow kartu), `500ms` (zoom halus `scale(1.03)` foto di dalam kartu saat hover).
- **Aksesibilitas Motion:** `@media (prefers-reduced-motion: reduce)` mengurangi gerakan secara global di [animation.css](../src/styles/utilities/animation.css).

### 6.4. Standar Fotografi & Media EmDash (`<Image />`)
- Semua foto CMS memakai `<Image image={...} sizes="..." />` dari `"emdash/ui"`, dan wajib dibungkus wadah ber-`overflow: hidden` dengan outline dalam `1px solid var(--color-media-outline)`.
- **Rasio Aspek Baku per Konteks:**
  - Hero Split Utama: `4 / 3` (desktop), `16 / 9` (mobile) — gunakan prop `priority` untuk LCP!
  - Kartu Program & Kartu Berita: `16 / 10`
  - Foto Profil CEO / Tokoh: `4 / 5` (portrait rapi)
  - Foto Galeri Kampus: `4 / 3`
  - Avatar Testimoni / Byline: `1 / 1` bulat (`--avatar-size-xs: 20px` s.d. `--avatar-size-lg: 40px`)
  - Logo Mitra (`partners`): tinggi maksimum terkunci (`max-height: 36px–44px`), `object-fit: contain`, tidak boleh terpotong (*no crop*).
- **Fallback Media Kosong:** Gunakan pola titik halus `.post__placeholder` (`radial-gradient` dengan `--color-border-strong`) agar kartu tanpa foto tidak pernah terlihat rusak.

---

## 7. Pustaka Primitif & Komponen UI

### 7.1. Primitif Global di `src/styles/`

| Komponen / Kelas | Varian | State & Aturan Pakai |
| --- | --- | --- |
| **Button (`.btn`)** | Primary (`.btn`), Ghost (`.btn--ghost`), Small (`.btn--sm`), Icon (`.icon-btn`) | Primary hanya untuk **1 aksi terpenting per section** (mis. `Daftar Online`). Aksi pendamping (mis. `Konsultasi WA`, `Lihat Program`) memakai `.btn--ghost`. Jangan menumpuk dua tombol primary bersebelahan. |
| **Chip / Tag (`.chip`)** | Pill 1px border dalam `<ul class="chips">` | Untuk tag berita, label durasi (`3 Bulan`), negara penempatan (`Turki`), dan jenis mitra (`P3MI Resmi`). Maksimal 2–3 chip per kartu agar tidak penuh. |
| **Section Head (`.section-head`)** | Judul di kiri + `.arrow-link` di kanan | Standar pembuka semua section daftar (`Program Kami` + `Lihat semua`, `MTC Event & News` + `Semua berita`). |
| **Eyebrow (`.eyebrow`)** | Mono uppercase `12px`, `--color-muted` | Maksimal 2–5 kata di atas judul utama/section. |
| **Empty State (`.empty-state`)** | Terpusat, maks `420px` | Wajib dipakai jika koleksi (`events`, `posts`, `gallery_items`, hasil search) sedang kosong. |

### 7.2. Komponen Pengecualian Template (Wajib Reuse)
Sesuai `AGENTS.md`, tiga komponen berikut di `src/components/` tetap dipakai langsung tanpa diduplikasi:
- `src/components/PostCard.astro` (`card`, `feature`, `row`) — untuk semua kartu & daftar artikel `posts`.
- `src/components/Byline.astro` — untuk kredit penulis (`Tim Redaksi MTC Internasional`, `I Putu Miasta`, dll.).
- `src/components/Pagination.astro` — untuk navigasi halaman cursor-based di `/posts`, `/category/[slug]`, `/tag/[slug]`.

### 7.3. Spesifikasi Komponen Domain MTC (Arsitektur Baru)

Penempatan mengikuti aturan kepemilikan `AGENTS.md` (*1–2 fitur → di owning feature; >= 3 fitur → `src/components/shared/<Name>/index.astro`; micro-component bebas domain → `src/components/ui/`*):

| Komponen | Pemilik / Lokasi Target | Anatomi Visual |
| --- | --- | --- |
| **ProgramCard** | `src/features/programs/components/ProgramCard/index.astro` *(dipakai oleh `programs`, `home`, `about` → jika 3 fitur aktif, promosikan ke `src/components/shared/ProgramCard/index.astro`)* | Kartu putih `.card` (`--radius-xl`, `--card-padding`, `--shadow-card`), foto `16/10` inset `--radius-lg`, baris meta mono (`duration`), judul `h3`, deskripsi 2 baris, maks 2 chip prospek karir, dan `.arrow-link` (`Pelajari program`). |
| **TestimonialCard** | `src/components/shared/TestimonialCard/index.astro` *(dipakai 3 fitur: `home`, `about`, `programs`)* | Kartu putih berbingkai halus dengan padding `var(--spacing-6)`, kutipan berukuran `--font-size-base`/`--font-size-lg` tanpa tanda kutip dekoratif berlebihan, garis pemisah `--color-border-subtle`, lalu footer profil: avatar bulat `40px`, nama alumni (`600`), label program (`--color-muted`), dan chip hasil penempatan (`Turki • 3 Bulan`). |
| **PartnerStrip** | `src/features/home/` atau `src/components/shared/PartnerStrip/index.astro` | Baris/grid logo dalam kotak netral halus (`--color-surface`, border `--color-border-subtle`, padding `var(--spacing-4)`), menampilkan logo `contain` + nama/negara kecil di bawahnya (atau label `partner_type`) sehingga mitra tidak lagi anonim. |
| **StatMetricGrid** | `src/features/home/components/StatsCtaSection.astro` | Grid angka dalam kotak berbatas hairline (`border-top`/`border-inline` `--color-border`), angka besar `Inter 600 tabular-nums` (`clamp(2rem, 1.5rem + 2vw, 3rem)`), label jelas, serta catatan kecil periode (`--color-muted`) agar metrik terasa kredibel. |
| **EventListRow** | `src/features/home/components/EventShowcaseSection.astro` | Daftar baris dipisah hairline `--color-border-subtle`: kolom kiri blok tanggal mono (`20 JAN` / `2026`), kolom tengah chip `event_type` + judul + deskripsi singkat + jam & lokasi, kolom kanan opsional tombol `.btn--ghost .btn--sm` bila ada link RSVP. |
| **FaqAccordion** | `src/components/shared/FaqAccordion/index.astro` *(atau di `contact` jika baru 1–2 fitur)* | Memakai elemen HTML native `<details>` & `<summary>` (0 KB JS!), tiap item dipisah hairline `--color-border`, ikon `+` berputar halus saat terbuka, jawaban dirender lewat `<PortableText />` dalam `.prose`. |
| **ContactForm Controls** | `src/features/contact/components/ContactForm.astro` | Input & textarea konsisten dengan `.site-search-input`: `min-height: 44px`, `border: 1px solid var(--color-border)`, `border-radius: var(--radius)`, `background: var(--color-surface)`, fokus `box-shadow: 0 0 0 3px var(--color-brand-ring)`, label selalu terlihat di atas input (bukan mengandalkan placeholder saja), plus status error/sukses yang jelas. |

---

## 8. Pemetaan Visual 14 EmDash `blockTypes` ke Pola `.band`

Setiap block dari [schema EmDash](../seed/seed.json) memiliki aturan layout dan batas kepadatan teks (*content guardrails*) agar tampilan tetap terjaga saat diedit di `/_emdash/admin`:

| No | Block Slug | Struktur Grid Desktop (`> 900px`) | Mobile (`<= 900px`) | Content Guardrail (Batas Ideal) |
| --- | --- | --- | --- | --- |
| 1 | `hero_banner` | Split 2 kolom (`1.1fr : 1fr`), gap `var(--spacing-10)`, teks kiri + foto kanan berbingkai `--radius-xl` | Stack 1 kolom (teks di atas, foto `16/9` di bawah) | Eyebrow `<= 5 kata`, H1 `<= 40 karakter`, deskripsi `<= 220 karakter`, maks 2 CTA |
| 2 | `page_header` | `.band.intro` satu kolom rata kiri, `max-width: 60ch`, opsional breadcrumb mono di atas eyebrow | Sama, padding mengecil otomatis | Judul `<= 50 karakter`, lead `<= 180 karakter` |
| 3 | `institution_intro` | Split 2 kolom (`0.85fr : 1.15fr`): kiri foto CEO/kampus + caption nama resmi; kanan narasi + grid 2×2 untuk 4 keunggulan | Stack 1 kolom; grid keunggulan tetap 2×2 (`<= 560px` jadi 1 kolom) | Tepat 4 poin keunggulan, tiap poin `<= 4 kata` judul |
| 4 | `vision_mission` | Grid 2 kolom (`1fr : 1.2fr`): kiri kartu Visi, kanan daftar Misi bernomor mono (`01`, `02`, `03`) | Stack 1 kolom | Visi 1 paragraf ringkas; Misi 3–5 poin terukur |
| 5 | `program_showcase` | `.section-head` + grid 3 kolom (`repeat(auto-fill, minmax(min(100%, 300px), 1fr))`) — untuk 5 program, tampil rapi 3 + 2 atau 2 + 3 | 1 kolom | Deskripsi kartu `<= 130 karakter` |
| 6 | `testimonial_showcase` | `.section-head` + grid 2 atau 3 kolom kartu kutipan editorial (atau 1 kutipan sorotan + 2 kartu sejajar) | 1 kolom | Kutipan ideal `<= 240 karakter` |
| 7 | `stats_cta` | Panel permukaan putih `--radius-xl` berbingkai ring: baris angka metrik (`tabular-nums`) + blok CTA WhatsApp/Daftar di sisi kanan | Stack vertikal | 2–4 metrik; wajib punya label & konteks jelas |
| 8 | `news_showcase` | `.section-head` + `.post-grid` menggunakan `PostCard variant="card"` (3 artikel terbaru) | 1 kolom | Selalu 3 kartu di Home |
| 9 | `event_showcase` | `.section-head` + daftar vertikal `EventListRow` dipisah hairline | Tanggal pindah ke atas judul | Tampilkan maks 3–4 agenda terdekat |
| 10 | `partner_showcase` | Mode Trust Strip (Home): flex/grid 4–6 kolom kompak. Mode Lengkap (About): dikelompokkan per `partner_type` | Grid 2 kolom | Wajib isi `name` & `alt` pada setiap logo |
| 11 | `gallery_showcase` | `.section-head` (+ chip filter album opsional di `/gallery`) + grid foto 3–4 kolom (`aspect-ratio: 4/3`, `--radius-lg`) | Grid 2 kolom | Home maks 8–12 foto; tiap foto punya `alt` bermakna |
| 12 | `contact_section` | Split 2 kolom (`1fr : 1fr`): kiri info kontak langsung (`site_config`: alamat, WA, telepon, email, jam operasional) + peta Denpasar; kanan panel form `ContactForm` | Stack 1 kolom (info kontak lalu form lalu peta) | Peta wajib memakai `site_config.maps_embed_url` (Denpasar, Bali) |
| 13 | `faq_showcase` | Split asimetris (`0.75fr : 1.25fr`): kiri eyebrow + judul + link WA bantuan; kanan daftar `FaqAccordion` | Stack 1 kolom | 4–6 pertanyaan kunci di landing page |
| 14 | `rich_text_section` | Kolom baca tunggal `.prose` (`max-width: var(--content-width)`) rata kiri di dalam `.frame` | Sama | Memakai blok standar Portable Text |

---

## 9. Kompatibilitas EmDash, Aksesibilitas & Quality Gate

### 9.1. Kompatibilitas EmDash Visual Editing
- Setiap field teks utama yang dirender dari entry EmDash menyebarkan atribut edit (`{...entry.edit.title}`, `{...entry.edit.short_description}`, dll.).
- Semua elemen yang memakai `-webkit-line-clamp` (seperti ringkasan kartu program/berita) **wajib** menambahkan aturan *unclamp* saat sedang diedit inline (mengikuti pola [PostCard.astro](../src/components/PostCard.astro#L250-L254)):
  ```css
  .card__excerpt[data-emdash-editing] {
  	display: block;
  	-webkit-line-clamp: unset;
  	overflow: visible;
  }
  ```

### 9.2. Standar Aksesibilitas (WCAG 2.1 AA)
- **Skip Link & Landmark:** Pertahankan `<a href="#main" class="skip-link">`, `<header>`, `<nav aria-label="...">`, `<main id="main">`, dan `<footer>`.
- **Keyboard & Focus:** Semua elemen interaktif memakai `:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 2px; }` (dan pola `:has(:focus-visible)` pada kartu seperti `PostCard.astro`).
- **Target Sentuh Mobile:** Tombol & link navigasi mobile minimal tinggi `40px–44px` (`2.5rem`).
- **High Contrast (`forced-colors: active`):** Pastikan status aktif navigasi, chip filter, dan accordion tetap memiliki border nyata (`1px solid CanvasText`).
- **Teks Alternatif (`alt`):** Semua foto praktik, foto CEO, foto alumni, dan logo mitra wajib memiliki `alt` deskriptif dari CMS (tidak boleh berisi URL mentah seperti di website lama).

### 9.3. Checklist Review Sebelum Merilis Setiap Perubahan UI
1. Tidak ada file baru di root `src/components/` (hanya `shared/`, `ui/`, `layout/`, atau di dalam `src/features/<feature>/`).
2. Tidak ada warna aksen kedua atau background section berwarna di luar `--color-brand`.
3. Semua section baru memakai `.band` + `.frame` dan sejajar dengan garis rail.
4. `bun run typecheck` lolos tanpa error.
5. Terverifikasi pada tampilan **Light Mode & Dark Mode**, **Desktop (`>= 1200px`) & Mobile (`~375px`)**, navigasi keyboard (`Tab`, `Enter`, `⌘K`/`Ctrl+K`), serta kondisi data kosong (*empty state*) dan `404`.
