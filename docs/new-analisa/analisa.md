# Analisa Teknis — Kilnfield Colts FC (`football-club-website-template`)

> **Objek analisis:** https://football-club-website-template-with-skill-md-and-d-v1.21st.app/
> **Sumber template:** 21st.dev (`@8b`) · MIT · satu file HTML
> **Tanggal analisis:** 6 Desember 2026
> **Ruang lingkup:** struktur halaman, isi konten, sistem desain, motion, aksesibilitas, SEO, performa, dan relevansinya untuk landing page MTC Internasional.

---

## 1. Ringkasan Eksekutif

**Kilnfield Colts** adalah landing page untuk klub sepak bola remaja nirlaba di Armley, Leeds. Halaman ini menarik bukan karena industrinya (jauh dari MTC), tetapi karena **arsitektur informasinya disusun untuk dua audiens sekaligus — anak dan orang tua — dan hampir seluruh keputusan orang tua dijawab di halaman yang sama**: jadwal, kelompok usia, janji layanan, pelatih, biaya, bantuan biaya, dan formulir pendaftaran.

Secara teknis, ini contoh yang sangat bersih dari **satu file HTML tanpa dependensi**:

| Aspek | Hasil terukur |
| --- | --- |
| Berat HTML | 108.024 byte (105 KB), 1.443 baris |
| CSS | 55,7 KB inline (27 blok `<style>`) |
| JS | 11.491 byte (10 blok inline, **0 file eksternal**) |
| Framework / build step | **Tidak ada** (0 React/Vue/Svelte/Tailwind, 0 `import`) |
| Section ber-ID | 11 |
| Animasi scroll | 16 `animation-timeline` + 23 `view-timeline`, semuanya dijaga atribut `[data-8b-live]` |
| Kontras teks aktual | Seluruh pasangan yang dipakai **lolos AA** (lihat §8) |
| Total transfer | ±1,26 MB (HTML 105 KB + gambar 0,99 MB + font 170 KB) |

**Verdikt:** kualitas rekayasa di atas rata-rata template gratis — progressive enhancement-nya benar, aksesibilitasnya matang, dan strukturnya lengkap. Kelemahannya bukan di kode, melainkan di **kesiapan produksi**: gambar masih hotlink ke Unsplash, formulir masih `action="#"`, dan `og:image` masih placeholder.

---

## 2. Metodologi & Batasan

**Yang dilakukan:**

1. Mengunduh HTML live (HTTP 200, 109.556 byte unduhan / 108.024 byte berkas) dan membandingkannya dengan sumber repositori — isinya identik.
2. Menjalankan Chrome headless pada 1440, 768, dan 390 px; juga merender **mode statis** dengan menghapus `<script data-8b-part="motion-gate">` untuk menguji fallback tanpa animasi.
3. Mengukur tinggi tiap section, hierarki heading, atribut ARIA, jumlah gambar, dan bobot aset secara langsung dari DOM/CSS.
4. Menghitung rasio kontras WCAG untuk seluruh pasangan warna palet (rumus luminans relatif sRGB).
5. Menguji pemakaian token: di mana oranye dipakai sebagai teks dan di mana sebagai latar.

**Batasan yang perlu dinyatakan:**

- Tinggi section di §3 diukur pada **mode statis** (tanpa animasi scroll). Pada mode live, beberapa section (mis. `week`) memakai pinning scroll sehingga tingginya berbeda.
- Perilaku di **Safari/Firefox tidak diuji**. Scroll-driven animation hanya berjalan di browser yang mendukung `animation-timeline`; sisanya jatuh ke layout statis.
- Tidak ada pengujian perangkat fisik, Lighthouse, atau jaringan lambat.
- Templat ini menyertakan `SKILL.md`, `AGENTS.md`, dan `DESIGN.md` di repositori sumber; dokumen tersebut **tidak** menjadi objek analisis ini.

---

## 3. Peta Halaman

Urutan dari atas ke bawah (hasil pengukuran mode statis, viewport 1440 × 900):

| # | Section (id) | Tinggi | Peran |
| --- | --- | --- | --- |
| — | `<header>` | — | Logo, 6 tautan navigasi, CTA "Free session", tombol menu (mobile) |
| 1 | `opening` | 1.030 px | Hero: pernyataan identitas + 2 CTA + foto huddle besar |
| 2 | `squads` | 1.283 px | 4 kartu kelompok usia (program) |
| 3 | `week` | 2.172 px | 7 hari kegiatan klub |
| 4 | `promises` | 1.564 px | 4 janji layanan (manifesto) |
| 5 | `fixtures` | 1.157 px | Tabel jadwal akhir pekan |
| 6 | `coaches` | 2.517 px | 4 profil pelatih + kutipan |
| 7 | `join` | 982 px | 4 langkah mendaftar |
| 8 | `voices` | 1.297 px | 6 testimoni (orang tua, pemain, relawan) |
| 9 | `fees` | 1.432 px | 3 tingkat biaya + pernyataan beasiswa |
| 10 | `faq` | 1.107 px | 6 pertanyaan dalam `<details>` native |
| 11 | `contact` | 1.037 px | Formulir pendaftaran + info lokasi & kontak |
| — | `<footer>` | — | 3 kolom tautan (14 tautan), sosial, hak cipta |

**Total tinggi dokumen (statis): 16.283 px.**

**Hierarki heading:** 1 `<h1>`, 10 `<h2>`, 20 `<h3>`. Satu halaman, satu h1, setiap section diberi h2 — struktur yang benar dan jarang ditemukan di template gratis.

---

## 4. Inventaris Konten per Section

### 4.1 `opening` (Hero)

- **Eyebrow:** `Kilnfield Colts FC · Armley, Leeds · since 1987`
- **H1 (200 karakter, 36 kata):**
  > "We’re a community football club for 480 boys and girls between five and eighteen. Nobody is cut, nobody spends a season on the bench, and every coach on our touchline is a trained volunteer who stays."
- **CTA primer:** `Find your squad` — **CTA sekunder:** `Read our four promises`
- **Media:** 1 foto huddle pemain, rasio lebar penuh.

Catatan: h1 adalah **kalimat penuh**, bukan nama merek. Nama merek ada di logo dan eyebrow.

### 4.2 `squads` (Program)

- **H2:** `Find your squad`
- **Intro:** "Squads are grouped by school year, never by talent. Pick your child’s age and come along to the next session: the first one is always free."
- **4 kartu** — masing-masing: rentang usia, nama, foto, jadwal 2 hari, deskripsi, dan chip:

| Kartu | Rentang | Jadwal | Chip |
| --- | --- | --- | --- |
| Mini Colts | Under 6 – 8 | Sabtu 9:00 · Rabu 17:30 | Mixed · 4 v 4 · No league |
| Juniors | Under 9 – 12 | Sabtu 10:30 · Selasa 18:00 | Mixed · 7 v 7 to 9 v 9 · League |
| Youth | Under 13 – 16 | Minggu 11:00 · Kamis 18:30 | 11 v 11 · County cup · Two levels |
| Girls | Under 10 – 18 | Senin 18:00 · Minggu 10:00 | Girls only · Six teams · Beginners welcome |

### 4.3 `week` (Jadwal mingguan)

- **H2:** `Seven days at Kilnfield`
- **Intro:** "The floodlights are on six nights a week. This is what a week at the ground looks like, from the first cones to the last huddle."
- **7 item** (Senin–Minggu), tiap item: nama hari, judul, deskripsi 1 kalimat. Contoh: `Boot swap` — "Outgrown boots come in, the right size goes out. No money changes hands."

### 4.4 `promises` (Manifesto)

- **H2:** `Four promises`
- **Intro:** "Written by parents in 1987 and still pinned to the clubhouse door. Every coach signs them before their first session."
- **4 janji:** Everybody plays · No trials under 13 · First kit is free · Coaches who stay — masing-masing disertai penjelasan operasional.

### 4.5 `fixtures` (Tabel)

- **H2:** `This weekend`
- **Intro:** "Saturday 11 and Sunday 12 October. Home games are at the Kilnfield on Example Lane; away grounds are listed in the league app."
- **Tabel 8 baris**, kolom: Team · Opponent · Kick-off · Ground.
- Satu-satunya `<table>` di halaman.

### 4.6 `coaches` (Profil)

- **H2:** `The coaches`
- **Intro:** "Thirty-two volunteers, every one with an FA coaching badge, a safeguarding certificate and a DBS check. Here are four of them."
- **4 profil:** nama, peran + lisensi + tahun bergabung, satu kutipan pribadi, foto.

### 4.7 `join` (Alur pendaftaran)

- **H2:** `How to join in`
- **Intro:** "From the first email to the first match usually takes about two weeks, and nothing in it costs a penny."
- **4 langkah bernomor besar:** Book a session · Come and play · Meet the squad · First match.

### 4.8 `voices` (Testimoni)

- **H2:** `From the touchline`
- **6 kutipan**, masing-masing dengan nama + peran: 4 orang tua, 1 mantan pemain/pelatih, 1 relawan.

### 4.9 `fees` (Biaya)

- **H2:** `What it costs`
- **Intro:** "Fees cover pitch hire, referees, league entries and insurance. Nobody on the committee is paid, and nothing is added on top."
- **3 tingkat:** Foundation (under 6–10) £12/bln · Development (11–14) £18/bln · Performance (15–18) £22/bln. Tiap tingkat: 3 butir cakupan, semuanya "First kit included".
- **Penutup:** "Money never decides who plays. One in five Colts is on a bursary, and nobody else ever knows." + CTA `Ask about a bursary` (`mailto:`).

### 4.10 `faq`

- **H2:** `Parents ask`
- **6 pertanyaan** dalam `<details>` native (tanpa JS): belum pernah bermain · apa yang dibawa · apakah ada seleksi · bagaimana pelatih diperiksa · bolehkah orang tua menonton · bagaimana cara membantu klub.

### 4.11 `contact`

- **H2 tiga baris beranimasi:** `Come and play.` / `First session free.` / `See you Saturday.`
- **Formulir** (`action="#"`, `method="post"`): nama depan anak, pilihan squad (4 opsi + placeholder), email orang tua, telepon (opsional), tombol `Book the session`, status `role="status"` tersembunyi.
- **Info:** alamat, telepon, email, jam clubhouse (Senin–Jumat 17:00–21:00; Sabtu 8:30–15:00; Minggu 9:30–14:00).

### 4.12 Header & Footer

- **Header:** logo, 6 tautan (Squads, The week, Promises, Coaches, Fees, FAQ), CTA "Free session". Di mobile menjadi tombol menu dengan `aria-expanded` + `aria-controls`.
- **Footer:** 3 kolom `<ul>` (14 tautan total, termasuk Instagram/Facebook/YouTube) + baris legal. Catatan: kolom-kolom ini **tidak** dibungkus `<nav>` dan tidak punya `aria-label`, jadi tidak terbaca sebagai grup navigasi oleh pembaca layar. Hak cipta: `Kilnfield © 2026 Kilnfield Colts FC · Design: 8B . Run by volunteers since 1987.` (perhatikan titik berlebih setelah "8B").

---

## 5. Sistem Desain

### 5.1 Token warna (6 token)

| Token | Nilai | Peran |
| --- | --- | --- |
| `--color-1` | `#141414` | Tinta / latar gelap |
| `--color-2` | `#ff4d1f` | Aksen tunggal (oranye) |
| `--color-3` | `#ece6d8` | Pasir terang (latar / teks di gelap) |
| `--color-4` | `#f6f3ec` | Krem (latar utama) |
| `--color-5` | `#5c5a55` | Abu hangat (teks sekunder) |
| `--color-6` | `#a7a194` | Abu terang (teks di latar gelap) |

Palet ini **mono-aksen**: satu oranye, sisanya netral hangat. Tidak ada hue kedua (tidak ada biru/hijau/ungu). Ini yang membuat halaman terasa seperti satu identitas, bukan kumpulan komponen.

### 5.2 Tipografi

| Token | Keluarga | Peran |
| --- | --- | --- |
| `--font-1` | `Pliant`, fallback `Pliant Fallback`, Arial Black | Display: judul, angka besar, label navigasi |
| `--font-2` | `Reddit Sans`, fallback `Reddit Sans Fallback`, Arial | Body: paragraf, metadata, tombol |

- **13 `@font-face`**, memetakan **9 berkas `.woff2`** (170 KB) — termasuk *fallback face* terpisah (`Pliant Fallback`) untuk mengunci metrik dan mencegah pergeseran layout saat font dimuat.
- Skala tipe memakai `clamp()` (44 kemunculan di CSS):

| Kelas | Ukuran | Line-height | Peran |
| --- | --- | --- | --- |
| `.m-text-2` | `clamp(46px, 8.2vw, 128px)` | 0.9 | Judul section raksasa |
| `.m-text-5` | `clamp(25px, 3.1vw, 46px)` | 1.08 | Sub-judul / kutipan besar |
| `.m-text-3` | `clamp(22px, 2vw, 28px)` | 1.0 | Judul kartu |
| `.m-text-7` | `clamp(19px, 1.7vw, 24px)` | 1.15 | Pertanyaan FAQ / intro |
| `.m-text-4` | `15px` | 1.25 | Body kecil |
| `.m-text-6` | `14px` | 1.4 | Metadata / status |

### 5.3 Spasi, radius, bayangan

- `--space-1: clamp(18px, 4.4vw, 64px)` — padding horizontal.
- `--space-2: clamp(88px, 11vw, 160px)` — padding vertikal section (sangat lega).
- `--radius-1: 999px` (pil/tombol), `--radius-2: 18px` (kartu/media).
- 3 bayangan: ring 1px, garis bawah aksen 4px, ring abu 1px.

### 5.4 Utilitas & komponen

Sistem kelasnya kecil dan konsisten: 378 atribut `class`, 133 token unik, dengan prefiks per section (`squads__`, `week__`, `fees__`) plus utilitas `m-*` (`m-text-2`–`m-text-7`, `m-btn`, `m-btn-2`, `m-field`, `m-link`). Ini pola **BEM-ish + utilitas minimal**, bukan utility-first.

Tombol: `min-height: 52px`, ikon panah dalam bulatan 40 px, dan animasi `::before` `scaleX(0 → 1)` saat hover/focus-visible.

### 5.5 Breakpoint

`380 · 420 · 560 · 760/761 · 860 · 960 · 1080/1081` px — **7 breakpoint**, cukup rapat. 6 media query `hover`, 1 deteksi `(pointer: fine)` di JS. Tidak ada `prefers-color-scheme`.

---

## 6. Pola Layout yang Menentukan

1. **Color blocking per section penuh.** Section berganti latar utuh: gelap (`opening`, `week`, `coaches`, `fees`, `contact`), krem (`squads`, `fixtures`, `voices`), pasir (`faq`), oranye (`promises`, `join`). Tidak ada kartu putih di atas kanvas — seluruh permukaan berwarna.
2. **Kartu bergantian warna.** `#squads .squads__card:nth-child(4n + 1)` oranye, `:nth-child(4n+2)` gelap, `:nth-child(4n+3)` pasir, `:nth-child(4n+4)` gelap. `#voices` memakai `3n+2` oranye.
3. **Tipografi sebagai gambar.** Judul section berukuran hingga 128 px, memenuhi lebar, dengan kontras ekstrem terhadap latar.
4. **Grid 12 kolom** untuk hero (`grid-template-columns: repeat(12, 1fr)`), dan grid 4 kolom untuk langkah `join`.
5. **Angka sebagai ornamen.** Langkah `join` memakai digit 1–4 raksasa; `fixtures` memakai tabel bergaris tegas.
6. **Sudut membulat hanya pada media & tombol** (18 px / 999 px); blok warna dibiarkan tajam — inilah yang memberi kesan "poster" bukan "dashboard".

---

## 7. Sistem Motion

### 7.1 Motion gate (inti progressive enhancement)

Seluruh animasi diaktifkan oleh **171 byte** JS:

```js
if (matchMedia('(prefers-reduced-motion: no-preference)').matches
    && CSS.supports('animation-timeline: view()'))
  document.documentElement.setAttribute('data-8b-live', '');
```

Konsekuensinya dapat diverifikasi:

| Pemeriksaan | Hasil |
| --- | --- |
| Selector `[data-8b-live]` di CSS | **85** |
| `animation-timeline` | 16 (CSS), 17 kemunculan total |
| `view-timeline` | 23 |
| Deklarasi animasi yang **tidak** dijaga `[data-8b-live]` | **0 dari 17** |

Artinya: tanpa dukungan browser, **seluruh animasi mati sekaligus** dan halaman tetap terbaca — bukan animasi setengah jalan.

### 7.2 Inventaris animasi

- **36 `@keyframes`**, termasuk `opening-rise`, `opening-open`, `squads-deal`, `week-rail`, `promises-*`, `coaches-*`, `join-*`, `fees-*`, `contact-*`, `motion-marquee`.
- **Named timeline**: `view-timeline: --week-room block;` lalu `animation-timeline: --week-room;` dengan `animation-range: cover 4vh cover 50vh` — pola yang lebih tepat daripada `view()` langsung.
- **`data-8b-fixed`** (3 kemunculan: 7, 4, 4) mematok jumlah item agar timeline tetap konsisten.
- JS pendukung 11,5 KB: `motionKit.scene()` (5 scene), `measure/remeasure` berbasis `requestAnimationFrame`, dan `realign()` yang mem-pause/play animasi saat ukuran berubah.

### 7.3 Reduced motion

Ketiga blok memakai kondisi **`prefers-reduced-motion: no-preference`** — animasi bersifat *opt-in*, bukan override `reduce`. Ditambah gerbang JS, artinya pada perangkat yang meminta reduced motion **tidak ada satu pun animasi yang masuk ke stylesheet**; konten tampil statis tanpa perlu `animation: none`.

### 7.4 Catatan penting untuk MTC

Efek `week` (scroll horizontal ter-pin 7 hari) **tidak portabel** begitu saja: bergantung pada markup dan timeline spesifik. Efek `squads` (kartu dibagikan seperti dek) juga bergantung pada JS pengukuran. Yang layak diambil adalah **pola gerbangnya**, bukan tiap animasinya.

---

## 8. Aksesibilitas

### 8.1 Struktur

| Item | Jumlah |
| --- | --- |
| `<header>` / `<nav>` / `<main>` / `<footer>` | 1 / 1 / 1 / 1 |
| Atribut `aria-*` | 45 |
| `:focus-visible` | 21 |
| Skip link | ada |
| `<label>` | 4 (membungkus input) |
| `required` | 3 |
| `role="status"` pada pesan form | ada |
| FAQ `<details>` native | 6 |
| `<fieldset>` / `<legend>` | 0 |

- Navigasi mobile memakai `aria-expanded` + `aria-controls`; `<nav>` punya `aria-label`.
- Gambar: 16/16 punya `alt`, 16/16 punya `width`+`height`, 15 `loading="lazy"`.
- Tidak ada `<h2>` yang dilewati; urutan heading valid.

### 8.2 Kontras (terukur, sRGB)

| Pasangan | Rasio | Status | Dipakai di halaman? |
| --- | --- | --- | --- |
| `#141414` di `#f6f3ec` | **16,62:1** | AAA | Ya (body, section krem) |
| `#141414` di `#ece6d8` | **14,81:1** | AAA | Ya (section `faq`) |
| `#ece6d8` di `#141414` | **16,62:1** | AAA | Ya (section gelap) |
| `#ff4d1f` di `#141414` | **5,56:1** | AA | Ya (`week__label`, `contact__row--1`) |
| `#141414` di `#ff4d1f` | **5,56:1** | AA | Ya (section oranye, tombol) |
| `#5c5a55` di `#f6f3ec` | **6,22:1** | AA | Ya (`squads__intro`, `fixtures`) |
| `#5c5a55` di `#ece6d8` | **5,54:1** | AA | Tidak (aman bila dipakai) |
| `#a7a194` di `#141414` | **7,17:1** | AA | Ya (`week__text`, `coaches` intro) |
| `#ff4d1f` di `#f6f3ec` | 2,99:1 | **Gagal** | **Tidak** — dijaga disiplin |
| `#ff4d1f` di `#ece6d8` | 2,66:1 | **Gagal** | **Tidak** |
| `#ece6d8` di `#ff4d1f` | 2,99:1 | **Gagal** | **Tidak** |
| `#5c5a55` di `#141414` | 2,67:1 | **Gagal** | **Tidak** |
| `#a7a194` di `#f6f3ec` | 2,32:1 | **Gagal** | **Tidak** |

**Kesimpulan kontras:** seluruh pasangan yang benar-benar dipakai lolos AA. Ini bukan kebetulan — desainer memakai aturan "oranye selalu bersama tinta gelap". Namun ada **risiko pemeliharaan**: lima pasangan yang gagal tersedia di palet dan tidak dilarang secara teknis. Kalau nanti MTC memakai palet ini, aturan pemasangan harus ditulis eksplisit (lihat `TASTE.md` §9).

### 8.3 Yang tidak ada

- Tidak ada `forced-colors` (Windows High Contrast).
- Tidak ada `prefers-contrast`.
- Tidak ada `<aside>`/`<article>` (semua konten di dalam `<section>`).
- Tidak ada skip-link kedua untuk navigasi dalam halaman.
- Grup tautan footer berupa `<ul>` tanpa `<nav aria-label>`, sehingga tidak diumumkan sebagai landmark navigasi.

---

## 9. SEO & Metadata

| Item | Isi / status |
| --- | --- |
| `<title>` | `Kilnfield Colts FC — youth football in Armley, Leeds` (52 karakter) |
| Meta description | 176 karakter, spesifik dan berbasis fakta |
| `og:type` / `og:title` / `og:description` | Ada |
| `og:image` | **`https://your-domain.example/preview.png`** — masih placeholder (`data-8b-placeholder="og-image"`) |
| `twitter:card` | `summary_large_image` |
| `canonical` | **Tidak ada** |
| JSON-LD (`application/ld+json`) | **Tidak ada** |
| `lang` | `en` |
| `robots` | Tidak ada (default) |
| Hreflang | Tidak ada |

**Dampak:** secara meta dasar baik (title + description jelas), tetapi tidak ada `SportsOrganization`/`EducationalOrganization` schema, tidak ada URL kanonik, dan kartu sosial akan menampilkan gambar rusak sampai diganti.

---

## 10. Performa & Aset

| Komponen | Nilai |
| --- | --- |
| HTML | 105 KB (termasuk 55,7 KB CSS + 11,5 KB JS) |
| Gambar | 16 file, **0,99 MB total** |
| Font | 9 file `.woff2`, 170 KB |
| Total perkiraan | **±1,26 MB** |
| Request eksternal | `images.unsplash.com` ×16, `fonts.gstatic.com` ×12 |

**Optimasi yang sudah benar:**

- Semua URL Unsplash memakai `auto=format&fit=crop&w=1170&q=60` — format otomatis (WebP/AVIF), lebar dibatasi, kualitas 60.
- 15/16 gambar `loading="lazy"`; 16/16 punya `width`/`height` sehingga ruang sudah dipesan (CLS kecil).
- Font di-*preload* lewat `@font-face` dengan fallback metrik.

**Optimasi yang belum ada:**

- **Tidak ada `srcset`/`sizes`** — satu gambar 1170 px dipakai untuk thumbnail 300 px maupun hero penuh.
- Gambar **hotlink**, bukan aset lokal. Kalau Unsplash berubah atau diblokir, halaman kehilangan seluruh fotonya.
- Tidak ada pemisahan CSS kritis; 55,7 KB CSS dirender inline pada satu dokumen (trade-off yang wajar untuk satu halaman).

---

## 11. Temuan & Risiko (berurut prioritas)

### P0 — memblokir rilis produksi

1. **`og:image` masih placeholder** (`your-domain.example/preview.png`). Kartu sosial akan rusak.
2. **Formulir `action="#"`**. Tidak ada endpoint; submit tidak mengirim apa pun. Ada `data-8b-placeholder="form"`.
3. **16 gambar hotlink ke Unsplash**. Tidak boleh dipakai di produksi; perlu diganti aset sendiri.

### P1 — penting sebelum dipakai serius

4. **Data kontak placeholder:** `Example Lane`, `LS0 0AA`, `0113 000 0000`, `hello@kilnfield.example`.
5. **Tidak ada mode gelap** (0 `prefers-color-scheme`, 0 `light-dark()`).
6. **Tidak ada gaya cetak** (`@media print` = 0) padahal klien biasanya meminta PDF.
7. **Tidak ada JSON-LD/canonical** — kehilangan rich result dan perlindungan URL duplikat.
8. **Tidak ada `srcset`** — pemborosan kuota pada perangkat kecil.
9. **Tidak ada `forced-colors`/`prefers-contrast`**.

### P2 — kualitas kode jangka panjang

10. **Tidak ada model data konten.** 0 `<template>`, dan ke-72 atribut `data-*` di markup seluruhnya bersifat presentasional (`data-8b-motion` 20, `data-8b-section` 13, `data-8b-enter` 11, `data-8b-part` 10, `data-8b-items` 8, `data-8b-placeholder` 7, `data-8b-fixed` 3). Tidak ada satu pun yang menjadi sumber data. Seluruh isi hardcoded; memindahkan ke CMS berarti menambah lapisan data dari nol.
11. **Harga hardcoded di markup** (`£12/£18/£22`), bukan dari data.
12. **Nama token generik** (`--color-1`…`--color-6`) kurang semantik dibanding `--color-brand`. Untuk MTC, `--primary` lebih tepat.
13. **Teks footer mengandung titik berlebih**: `Design: 8B . Run by volunteers since 1987.`
14. **`lang="en"`** dan seluruh copy berbahasa Inggris; tidak ada jalur terjemahan.

---

## 12. Pemetaan ke Kebutuhan MTC Internasional

| Kebutuhan MTC | Padanan Kilnfield | Status di mockup MTC |
| --- | --- | --- |
| Hero dengan janji lembaga | `opening` | Sudah ada |
| Katalog program | `squads` (4 kartu) | Sudah ada (5 kartu) — **lebih lengkap** |
| Jadwal / agenda | `week` + `fixtures` | Sudah ada (`berita` + agenda) |
| Janji layanan / keunggulan | `promises` | Sudah ada (4 poin) |
| Profil pengajar | `coaches` | **Belum ada** |
| Alur pendaftaran bertahap | `join` | **Belum ada** |
| Bukti sosial | `voices` (6, multi-peran) | Sudah ada (3 alumni) |
| **Biaya & paket** | `fees` (3 tingkat + beasiswa) | **Belum ada** |
| FAQ | `faq` (6 `<details>`) | Sudah ada (4) |
| Formulir pendaftaran | `contact` (4 field) | Sudah ada (6 field) |
| Legalitas / payung hukum | — (tidak relevan untuk klub) | Sudah ada (P3MI) — **keunggulan MTC** |
| Jalur pendidikan internasional | — | Sudah ada (Casa College) — **keunggulan MTC** |
| Marquee mitra | — | Sudah ada — **keunggulan MTC** |

**Empat kesenjangan yang perlu ditambal di mockup MTC:** biaya, alur pendaftaran, profil instruktur, dan section keberatan calon siswa (pola `nervous` dari template Merge).

---

## 13. Rekomendasi Adopsi untuk Astro + EmDash

**Yang layak diambil (pola, bukan kode):**

1. **`fees`** → blok `program_showcase` varian harga, atau collection `programs` + field `tuition`/`payment_terms`.
2. **`join`** → blok `enrollment_steps` (repeater: nomor, judul, deskripsi).
3. **`coaches`** → collection `instructors` (nama, lisensi, pengalaman, kutipan, foto).
4. **`faq`** → sudah sesuai: gunakan `<details>` native (0 KB JS), jangan accordion berbasis JS.
5. **Aturan warna bergantian** → boleh diadopsi sebagai varian kartu, tetapi **wajib** memakai hue `217.5` (lihat `TASTE.md` §9).
6. **Motion gate** → pola ini sudah kita pakai; pertahankan.

**Yang tidak boleh dibawa:**

- Hotlink Unsplash, `action="#"`, `og:image` placeholder, dan harga hardcoded.
- Palet oranye (bukan brand MTC) dan font Pliant/Reddit Sans (bukan brand MTC).
- Struktur warna-blocking penuh jika bertabrakan dengan aturan `.band` + `.frame` di `AGENTS.md`.

---

## 14. Kesimpulan

Kilnfield Colts adalah template yang **dikerjakan dengan niat**: satu file, tanpa dependensi, gerbang animasi 171 byte, aksesibilitas matang, dan struktur informasi yang menjawab pertanyaan nyata orang tua.

Bagi MTC, nilainya bukan pada tampilan, melainkan pada **empat pola section** — biaya, alur pendaftaran, profil instruktur, dan FAQ native — yang persis menutup celah "tinggi janji, tipis detail keputusan" yang tercatat di `docs/analisa.md`.

Untuk produksi, template ini harus melalui tiga perbaikan wajib: gambar lokal, `og:image` nyata, dan formulir dengan endpoint.

---

## Lampiran A — Inventaris Animasi per Section

Diambil dari deklarasi CSS dan atribut `data-8b-*` pada markup. Semua animasi di tabel ini hanya aktif di bawah `[data-8b-live]`, kecuali `opening` yang memakai animasi **berbasis waktu** (bukan timeline scroll).

| Section | Pemicu di markup | Elemen | Timeline | `animation-range` | Efek yang terlihat |
| --- | --- | --- | --- | --- | --- |
| `opening` | *(tanpa `data-8b-motion`)* | `.opening__intro`, `.opening__window`, `.opening__title`, `img` | — (time-based) | — | Naik 28 px (0,75 s), membuka lewat `clip-path` (0,8 s), geser `-5vw` (0,9 s), foto *drift* 6 s `infinite alternate` |
| `squads` | `motion="shift"` + `items` | `.squads__card` | `--squads-deck`, `--squads-item` | `cover 2vh → cover 45vh`; deck: komputasi `--i`/`--n`/`--squads-deck-h` | Kartu "dibagikan" dari tengah: `scale .9 → 1`, `rotate` bertahap, lalu masuk satu per satu |
| `week` | `items` + `fixed="7"` | `.week__rail`, `.week__big` | *(implicit)* | `cover 100vh → calc(100vh + --week-distance)`; big: `--week-big-a/b` | Section dipin 100vh, rel hari bergulir horizontal, angka besar bergeser berlawanan |
| `promises` | `motion="shift"` + `items` + `fixed="4"` | `.promises__item` | *(implicit)* | `cover 20vh → cover calc(100% - 22vh)` | Garis teks terisi progresif lewat `--promises-p` (−100 → 100) |
| `fixtures` | `motion="rise shift"`, `enter="92%"` | `tbody tr` | *(implicit)* | masuk pada `92%` viewport | Baris tabel naik + `clip-path` terbuka |
| `coaches` | `motion="shift"` + `items` + `fixed="4"` | `.coaches__first`, `.coaches__last`, `.coaches__photo` | `--coaches-item` | `cover 8vh → 58vh`; foto `14vh → 64vh` | Nama bergeser dari luar, foto terbuka dari tengah (`inset(0 50% round 18px) → inset(0 round 18px)`) |
| `join` | `motion="shift"` + `items` | `.join__num`, `.join__title`, `.join__text` | `--join-list`, `--join-item` | `cover 5vh → 50vh`; list: komputasi `--join-h`/`--i`/`--n` | Angka "mendarat" (`scale 3 → 1`), kata muncul dari 26 px, opacity bertahap |
| `voices` | `motion="shift marquee"` + `items` | `.voices__card` | *(implicit)* + marquee | — | Kartu bergeser; mode `is-looping` mengubah grid menjadi `flex` selebar konten |
| `fees` | `motion="rise shift"`, `enter="92%"` | `.fees__field--2`, `.fees__col--1/--3` | `--fees-t1` | `cover 8vh → calc(50% - 2vh)` | Kolom melebar dari `scaleX 2.9977 → 1` (desktop) / `scaleY 2.9967 → 1` (mobile); teks masuk dari −100%/+100% |
| `faq` | `motion="rise shift"`, `enter="92%"` | `.faq__item` | *(implicit)* | masuk pada `92%` viewport | Naik 28 px + `clip-path` terbuka |
| `contact` | `motion="shift"` | `.contact__row` | `--contact-t1` | `cover 0% → 100%` | Tiga baris judul bergeser berlawanan arah (`-16vw → 16vw` dan sebaliknya) |

**Kelompok 36 `@keyframes` menurut fungsi:**

| Kelompok | Keyframes |
| --- | --- |
| Entrance berbasis waktu | `opening-rise`, `opening-open`, `opening-slide`, `opening-drift` |
| Reveal scroll generik | `motion-rise-clippath`, `motion-rise-translate`, `motion-shift`, `motion-marquee` |
| Dek kartu | `squads-deal`, `squads-li-squads-card-translate(-2)`, `squads-li-squads-card-rotate(-2)` |
| Rel & ornamen | `week-rail`, `week-big` |
| Progres teks | `promises-li-promises-item---promises-p` |
| Mosaik foto/nama | `coaches-first/last/photo-wide`, `coaches-first/last/photo-narrow` |
| Langkah | `join-appear`, `join-land`, `join-word`, `join-p-join-num-scale/-translate` |
| Kolom biaya | `fees-div-fees-field-scale-d/-m`, `fees-div-fees-field-translate-d/-m`, `fees-div-fees-col-translate(-2)` |
| Baris kontak | `contact-span-contact-row-translate(-2)` |
| Tautan | `m-link-pass` |

**Catatan portabilitas (penting):** sebagian besar `animation-range` memakai variabel yang **diisi oleh JS hasil pengukuran** (`--i`, `--n`, `--squads-deck-h`, `--join-h`, `--week-distance`, `--week-big-a/b`). Nilai itu tidak tersedia murni dari CSS, sehingga koreografi `squads`, `week`, dan `join` **tidak dapat direproduksi tanpa JS pengukuran** — inilah alasan lampiran ini menandai efek tersebut sebagai "tidak portabel".

---

## Lampiran B — Spesifikasi Style per Komponen

Nilai diambil langsung dari CSS. `token` merujuk ke tabel §5.1–§5.3.

| Komponen / Section | Spesifikasi kunci | Perilaku responsif |
| --- | --- | --- |
| Nav bar | `min-height: 64px`; `padding: 8px 8px 8px 22px`; `border-radius: 999px`; latar `--color-4` | ≤1080 px tautan diganti menu; ≤560 px CTA disederhanakan; ≤380 px wordmark mengecil |
| Hero `.opening__stage` | 3 kolom; `min-height: 100vh` / `100svh`; kolom `padding: 104px 28px 30px` | ≤760 px menjadi 1 kolom |
| Hero `.opening__second` | grid 12 kolom; `column-gap: 20px`; `padding: 132px var(--space-1) var(--space-1)` | ≤760 px 1 kolom |
| Jendela hero | `height: min(21vh, 200px)`; `aspect-ratio: 4 / 5`; `border-radius: 18px` | diskalakan ulang di ≤760 px |
| Kartu program | `padding: 20px 20px 22px`; `border-radius: var(--radius-2)`; `gap: 12px`; foto `aspect-ratio: 4/5`, radius 12 px | Deck 4 kolom `gap: 16px` → ≤1080 px 2 kolom → ≤560 px 1 kolom |
| Tabel fixtures | `<table>` penuh; `thead th` warna `--color-5`, garis bawah 2 px | ≤760 px `thead` disembunyikan secara aksesibel (`clip: rect(0 0 0 0)`), tiap `tr` menjadi grid 2 kolom |
| Rel mingguan (`week`) | `.week__track` grid 4 kolom, `gap: 48px 20px`; `.week__day` `padding-top: clamp(40px,5vw,64px)` | 4 → ≤1080 px 3 → ≤760 px 2 (`gap: 36px 14px`) → ≤420 px 1 |
| Promises head | `1.2fr / 1fr`, `gap: 24px 48px` | ≤760 px 1 kolom |
| Baris pelatih | `grid-template-columns: auto 1fr auto`; `gap: 20px 40px`; `padding: clamp(28px,4vw,48px) 0` | ≤760 px 1 kolom; foto `aspect-ratio: 4/5`, radius 18 px |
| Langkah join | 4 kolom; tiap langkah `padding: 28px 24px 12px`; `gap: 12px` | ≤1080 px 2 kolom (border menyesuaikan), ≤560 px 1 kolom |
| Kartu testimoni | `min-height: 340px`; `padding: 26px 26px 24px`; `border-radius: 18px`; latar `--color-1` | Grid 3 kolom `gap: 16px` → ≤960 px, ≤560 px; `is-looping` → `flex` `max-content` |
| Kolom biaya | `min-height: min(72vh, 620px)`; `padding: clamp(28px,3vw,44px) 28px`; `gap: 16px` | Stage 3 kolom → ≤760 px 1 kolom |
| FAQ item | `summary` `padding: 22px 0`; ikon `38px` lingkaran, border 2 px | sama; ikon berputar 45° saat `open` |
| Form kontak | `.contact__body` `1.4fr / 1fr`, `gap: 56px 80px`; `.contact__fields` 2 kolom `gap: 26px 28px`; `.contact__form` `gap: 30px` | ≤860 px 1 kolom; fields → 1 kolom ≤560 px |
| Tombol `.m-btn` | `min-height: 52px`; `padding: 6px 6px 6px 24px`; `border-radius: 999px`; `font-size: 16px`; *mark* `40px` lingkaran | tetap; label bisa menyusut |
| Input `.m-field__input` | `min-height: 52px`; `padding: 12px 0`; `border-radius: 0`; `background: transparent`; `font-size: 18px` | tetap (garis bawah, bukan kotak) |
| Media/ foto | `border-radius: 18px`; `aspect-ratio: 4/5` (portret) atau 4/3 (landskap) | — |
