# Design System — MTC Internasional

> **Status:** spesifikasi final hasil penggabungan **kebutuhan proyek** (`AGENTS.md`, `CLAUDE.md`, `README.md`) dengan **analisa referensi** (`docs/new-analisa/analisa.md`, `docs/new-analisa/TASTE.md`).
> **Hierarki:** kebutuhan menang atas analisa. Bila ada konflik, lihat `docs/new-analisa/final-new-analisa.md` §5.
> **Berlaku untuk:** Astro + EmDash (`output: "server"`), Tailwind 3 (`tw-`), token di `src/styles/tokens.css`, override di `src/styles/theme.css`.

---

## 1. Prinsip

1. **Satu brand, satu aksen.** Seluruh warna aksen berasal dari `--primary: 217.5 57.8% 32.5%`. Tidak ada hue kedua.
2. **Frame utuh.** Setiap section adalah `.band`; isinya di dalam `.frame`. Rail, hairline, dan crosshair harus sejajar dari header sampai footer.
3. **Ketenangan institusional.** Ruang lega, tipografi tenang, warna netral. Kesan "sekolah hospitality yang berwibawa", bukan "brosur promosi".
4. **Fakta di atas klaim.** Angka, nama, dan bukti menggantikan superlatif.
5. **Native-first.** `<details>`, `<dialog>`, `<table>`, dan CSS scroll-driven animation dipakai sebelum menambah JS.
6. **Aksesibel secara terukur.** Setiap pasangan teks/latar diuji; angka kontrasnya tercantum di dokumen ini.

---

## 2. Fondasi

### 2.1 Warna

#### Token brand (wajib, dari branding resmi)

```css
:root {
	--primary: 217.5 57.8% 32.5%;          /* #234783 — MTC Royal Blue */
	--primary-hover: 217.5 57.8% 25.5%;    /* #1b3867 */
	--primary-dark: 217.5 78% 72%;         /* #80aaef */
	--primary-dark-hover: 217.5 82% 79%;   /* #9ebef5 */

	--color-brand: light-dark(hsl(var(--primary)), hsl(var(--primary-dark)));
	--color-brand-hover: light-dark(hsl(var(--primary-hover)), hsl(var(--primary-dark-hover)));
	--color-on-brand: light-dark(#ffffff, #0a0a0a);
	--color-brand-ring: color-mix(in srgb, var(--color-brand) 30%, transparent);
}
```

#### Tint turunan brand (hanya hue 217.5)

```css
:root {
	/* panel lembut: kartu harga unggulan, callout, blok FAQ */
	--color-brand-tint: light-dark(hsl(217.5 42% 96.5%), hsl(217.5 30% 18%));      /* #f2f5fa / #202a3c */
	--color-brand-tint-border: light-dark(hsl(217.5 38% 86%), hsl(217.5 26% 33%)); /* #ced8e9 / #3e4f6a */
}
```

#### Batas kontrol formulir (memisahkan diri dari `--color-border`)

```css
:root {
	--color-field-border: light-dark(#8a8a8a, #767676);
	--color-field-border-hover: light-dark(#6b6b6b, #8a8a8a);

	/* semantik, bukan aksen: hanya untuk error/validasi */
	--color-danger: light-dark(#b42318, #fca5a5);
}
```

`--color-danger` hanya untuk status kesalahan; kontrasnya **6,57:1** di atas putih dan **9,71:1** di atas `#141414`. Jangan dipakai sebagai aksen dekoratif.

> **Kenapa token baru?** `--color-border-strong` bawaan (#d4d4d4) hanya **1,48:1** terhadap putih — di bawah ambang 3:1 untuk batas komponen UI (WCAG 1.4.11). `--color-field-border` mencapai **3,45:1** (light) dan **4,06:1** (dark).

#### Permukaan netral (bawaan `tokens.css`, tidak diubah)

| Token | Light | Dark | Peran |
| --- | --- | --- | --- |
| `--color-bg` | `#fafafa` | `#0a0a0a` | Kanvas |
| `--color-surface` | `#ffffff` | `#141414` | Kartu, input, panel |
| `--color-fill` | `#f2f2f2` | `#1f1f1f` | Chip, kode, hover |
| `--color-fill-strong` | `#e8e8e8` | `#2a2a2a` | Hover chip |
| `--color-text` | `#171717` | `#ededed` | Teks utama |
| `--color-text-secondary` | `#525252` | `#a3a3a3` | Paragraf pendukung |
| `--color-muted` | `#6b6b6b` | `#8f8f8f` | Meta/label |
| `--color-border` | `#e5e5e5` | `#262626` | Rail, garis |
| `--color-border-strong` | `#d4d4d4` | `#3a3a3a` | Crosshair, hover |

#### Kontras terukur (wajib dipatuhi)

| Pasangan | Rasio | Status |
| --- | --- | --- |
| `--color-on-brand` putih di atas `--color-brand` | **9,13:1** | AAA |
| `--color-brand` di atas putih | **9,13:1** | AAA |
| `--color-brand` di atas `#fafafa` | **8,75:1** | AAA |
| `--color-brand-hover` di atas putih | **11,61:1** | AAA |
| `#171717` di atas `--color-brand-tint` (light) | **16,41:1** | AAA |
| `#525252` di atas tint (light) | **7,15:1** | AA |
| `#6b6b6b` di atas `#fafafa` | **5,11:1** | AA |
| `#6b6b6b` di atas `#f2f2f2` | **4,76:1** | AA |
| `#0a0a0a` di atas `--primary-dark` (dark) | **8,40:1** | AAA |
| `--primary-dark` di atas `#0a0a0a` | **8,40:1** | AAA |
| `--primary-dark` di atas `#141414` | **7,82:1** | AAA |
| `#ededed` di atas `#0a0a0a` | **16,91:1** | AAA |
| `#a3a3a3` di atas `#141414` | **7,30:1** | AA |
| `#8f8f8f` di atas `#141414` | **5,70:1** | AA |
| `#a3a3a3` di atas tint (dark) | **5,71:1** | AA |
| `--primary-dark` di atas tint (dark) | **6,11:1** | AA |
| `--color-field-border` vs putih | **3,45:1** | UI ≥3:1 |
| `--color-field-border` vs `#141414` (dark) | **4,06:1** | UI ≥3:1 |

**Guardrail:** `--color-muted` di atas tint gelap hanya **4,45:1** — jangan dipakai; gunakan `--color-text-secondary`. Semua pasangan oranye/merah dari referensi **tidak berlaku**.

### 2.2 Tipografi

| Token | Keluarga | Sumber | Peran |
| --- | --- | --- | --- |
| `--font-body` | **Inter** (400/500/600/700) | `astro.config.mjs` | Body, UI, tombol |
| `--font-heading` | **Source Serif 4** (400/500/600) | `--font-serif` → lihat §9.1 | Display: h1, h2, kutipan |
| `--font-mono` | **JetBrains Mono** (400/500) | `astro.config.mjs` | `.eyebrow`, meta, nomor, label |

```css
/* theme.css */
:root {
	--font-heading: var(--font-serif);
}
```

> **D1 (dari analisa final):** serif display diizinkan karena `AGENTS.md` menyebut Source Serif sebagai alternatif resmi. Membatalkannya cukup satu baris: `--font-heading: var(--font-body);`.

#### Skala tipe

| Peran | Token | Ukuran | Line-height | Tracking | Weight |
| --- | --- | --- | --- | --- | --- |
| Hero | `--font-size-hero` | `clamp(2.5rem, 1.8rem + 3.4vw, 4rem)` | 1.05 | `-0.035em` | 600 serif |
| Page title | `--font-size-display` | `clamp(2.25rem, 1.6rem + 2.6vw, 3.5rem)` | 1.1 | `-0.035em` | 600 serif |
| Section title | `--font-size-section` | `clamp(1.5rem, 1.25rem + 1.1vw, 2rem)` | 1.2 | `-0.02em` | 600 serif |
| Card title | `--font-size-lg` → `--font-size-xl` | `1.125rem → 1.25rem` | 1.3 | `-0.01em` | 600 serif |
| Lead | `--font-size-lg` | `1.125rem` | 1.6 | normal | 400 |
| Body | `--font-size-base` | `1rem` | 1.6 | normal | 400 |
| Small | `--font-size-sm` | `0.875rem` | 1.5 | normal | 400 |
| Label / eyebrow | `--font-size-label` | `0.75rem` | 1.3 | `0.08em` uppercase | 500 mono |
| Meta | `--font-size-xs` | `0.8125rem` | 1.375 | normal | 500 |

**Aturan:** judul section **maksimum 2rem** (32 px) dan hero **maksimum 4rem** (64 px). Referensi memakai 128 px uppercase — **ditolak** agar tetap terbaca sebagai institusi, bukan poster.

**Angka:** `font-variant-numeric: tabular-nums` untuk statistik, harga, tanggal, nomor langkah.

**Panjang baris:** lead `≤ 60ch`; body `.prose` `≤ var(--content-width)` (680 px); judul `≤ 22ch`.

### 2.3 Spasi, radius, bayangan

| Kelompok | Token | Nilai |
| --- | --- | --- |
| Spasi mikro | `--spacing-1…3` | 4 / 8 / 12 px |
| Spasi komponen | `--spacing-4…6` | 16 / 20 / 24 px |
| Spasi grup | `--spacing-8…12` | 32 / 40 / 48 px |
| Spasi makro | `--spacing-16…24` | 64 / 80 / 96 px |
| Ritme section | `--section-space` | `clamp(3rem, 2rem + 3.5vw, 5.5rem)` |
| Padding body kartu | `--card-body-padding` | `1.25rem` |
| Radius kartu | `--radius-xl` | 18 px |
| Radius media dalam kartu | `--radius-lg` | 12 px |
| Inset media | `--card-padding` | 6 px (**konsentris**: 18 = 12 + 6) |
| Radius input | `--radius` | 8 px |
| Radius pil | `--radius-full` | 999 px |
| Bayangan | `--shadow-card`, `--shadow-card-hover` | bawaan `tokens.css` |

> **Konsentris wajib:** jangan memberi padding body 20 px pada kartu bermedia tanpa menghitung ulang radius. Media memakai inset 6 px; body diletakkan **di bawah** media dengan padding 20 px.

### 2.4 Frame, ritme, breakpoint

| Properti | Nilai |
| --- | --- |
| Lebar frame | `--wide-width: 1200px` |
| Kolom baca | `--content-width: 680px` |
| Jarak tepi → rail | `--frame-margin: clamp(0.75rem, 3vw, 2rem)` |
| Rail → konten | `--frame-padding: clamp(1rem, 3vw, 2rem)` |
| Padding section | `--section-space` (lihat §2.3) |
| Tinggi header | `--nav-height: 64px` |

**Breakpoint baku:** `1100 · 900 · 720 · 560 · 380` px.

| Breakpoint | Perilaku |
| --- | --- |
| `> 1100` | Grid 3 kolom penuh; artikel 3 kolom; hero split 2 kolom |
| `≤ 1100` | Grid 3 → 2 kolom; artikel 1 kolom; TOC disembunyikan |
| `≤ 900` | Hero split menumpuk; footer 2 kolom; profil instruktur menumpuk |
| `≤ 720` | `.section-head` menumpuk kiri; tabel jadwal menjadi kartu |
| `≤ 560` | Semua grid 1 kolom; footer 1 kolom; chips membungkus |
| `≤ 380` | Wordmark mengecil; padding frame minimum |

> **Catatan implementasi:** `.band` dan `.section` didefinisikan di `Base.astro` dengan padding bawaan. Ritme baru diterapkan lewat override di `theme.css`:
> ```css
> :root { --section-space: clamp(3rem, 2rem + 3.5vw, 5.5rem); }
> .section { padding-block: var(--section-space); }
> ```

---

## 3. Komponen

Setiap komponen: **anatomi → token → state → aksesibilitas**.

### 3.1 Section head

- **Anatomi:** `.eyebrow` (mono, uppercase) → judul (`--font-size-section`) → lead opsional → `.arrow-link` di kanan.
- **Layout:** flex, `align-items: flex-end`, `gap: var(--spacing-6)`, membungkus di ≤720 px.
- **Aturan:** maksimal **satu** arrow-link per section head.

### 3.2 Button

| Varian | Latar | Teks | Border |
| --- | --- | --- | --- |
| `.btn` (primary) | `--color-brand` | `--color-on-brand` | transparan |
| `.btn:hover` | `--color-brand-hover` | `--color-on-brand` | — |
| `.btn--ghost` | `transparent` | `--color-text` | `1px --color-border-strong` |
| `.btn--sm` | — | — | `min-height: 36px` (desktop), tetap ≥44 px di sentuh |

- `min-height: 44px` (target sentuh), padding `0.75rem 1.5rem`, radius `--radius-full`, `font-weight: 600`.
- **Satu primary per section.** Aksi sekunder memakai ghost.
- Fokus: `outline: 2px solid var(--color-brand); outline-offset: 2px` + `box-shadow: 0 0 0 4px var(--color-brand-ring)`.
- Hover lift maksimum `translate: 0 -1px`; tanpa `scale`.

### 3.3 Chip

- `1px solid var(--color-border-strong)`, radius `--radius-full`, `--font-size-xs`, weight 500, padding `2px 10px`.
- Maksimal **3 chip** per kartu; tidak dipakai untuk aksi (itu tombol).

### 3.4 Card

- Latar `--color-surface`, ring `1px var(--color-ring)`, radius `--radius-xl`, `--shadow-card`.
- Media di dalam: inset `--card-padding` (6 px), radius `--radius-lg`, `outline: 1px solid var(--color-media-outline)`.
- Body: padding `--card-body-padding` (20 px), `gap: var(--spacing-3)`.
- Hover (kartu interaktif): `--shadow-card-hover`, `translate: 0 -2px`, media `scale(1.03)`, `transition: var(--transition-base)`.

### 3.5 Program card

```
[media 16/10]
[eyebrow mono: durasi / level]
[h3: nama program]
[p: 1–2 baris, maks 130 karakter]
[chips: 2–3 prospek karir]
[arrow-link: "Pelajari program"]
```

- Deskripsi memakai `-webkit-line-clamp: 2` **dan** aturan unclamp saat `[data-emdash-editing]`.
- Seluruh kartu bukan link; hanya arrow-link (menghindari dua target yang bertumpuk).

### 3.6 Pricing card (`pricing_showcase`)

| Bagian | Spesifikasi |
| --- | --- |
| Kartu | Sama seperti §3.4; varian unggulan memakai `--color-brand-tint` + `1px --color-brand-tint-border` |
| Header | Nama tingkat + audiens (`--font-size-sm`, muted) |
| Harga | Serif 600, `--font-size-3xl`, `tabular-nums`; periode `--font-size-sm` muted |
| Inklusi | `<ul>` dengan `border-top: 1px solid var(--color-border-subtle)` per item, padding `10px 0` |
| Catatan beasiswa | Panel tint, `--font-size-sm`, disertai `.btn--ghost` |
| Mobile | 3 kolom → 1 kolom; urutan mengikuti prioritas, bukan `order` visual |

**Aturan konten:** harga wajib berasal dari CMS (`programs.tuition`), bukan hardcoded. Bila belum ada angka final, tampilkan **rentang** dan rincian cakupan — jangan mengarang.

### 3.7 Step list (`enrollment_steps`)

- Grid 4 kolom, `gap: 0`, tiap langkah `padding: 28px 24px` dengan `border-inline-start` hairline.
- Nomor: mono, `--color-brand`, `--font-size-lg`, `tabular-nums`.
- Mobile: 4 → 2 kolom (≤1100) → 1 kolom (≤560); border disesuaikan agar tidak menggantung.

### 3.8 Instructor row (`instructor_showcase`)

- Grid `auto 1fr auto` (foto, identitas, kredensial).
- Foto `4/5`, lebar `clamp(72px, 8vw, 112px)`, radius `--radius-lg`.
- Kutipan pribadi opsional, maks 160 karakter.
- Mobile: menumpuk; foto di atas.

### 3.9 Testimonial card

- Kutipan serif `--font-size-lg`, lalu hairline `--color-border-subtle`, lalu baris: avatar 40 px (bulat) + nama + peran + chip hasil (mis. "Turki • 3 bulan").
- Chip hanya bila datanya ada; jangan mengarang negara penempatan.

### 3.10 FAQ (`<details>` native)

- `summary`: padding `18px 0`, weight 600, ikon `+` 20 px; `details[open]` memutar ikon 45°.
- `details` dipisah `border-bottom: 1px solid var(--color-border)`.
- Body: `.prose`, `--color-text-secondary`, padding bawah 16 px.
- **Tanpa JS.** Bila ingin animasi buka/tutup, gunakan `interpolate-size: allow-keywords` + `::details-content` di dalam `@media (prefers-reduced-motion: no-preference)`.

### 3.11 Form controls

| Properti | Nilai |
| --- | --- |
| Label | Selalu terlihat di atas input; `--font-size-sm`, weight 600 |
| Input | `min-height: 44px`; padding `0.6rem 0.85rem`; border `1px solid var(--color-field-border)`; radius `--radius`; latar `--color-surface` |
| Hover | `border-color: var(--color-field-border-hover)` |
| Fokus | `border-color: var(--color-brand)` + `box-shadow: 0 0 0 3px var(--color-brand-ring)` |
| Error | `border-color: var(--color-danger)` + teks error `--color-danger` dengan `aria-describedby` + ikon |
| Status | `role="status"` + `aria-live="polite"` |
| Select | Placeholder sebagai `<option value="">` pertama, `required` |

> Warna error di luar hue brand **diizinkan** karena semantik (bukan aksen dekoratif), tetapi wajib ≥4,5:1 dan disertai ikon/teks — jangan mengandalkan warna saja.

### 3.12 Stat metric

- Angka: serif 600, `clamp(2rem, 1.5rem + 2vw, 3rem)`, `tabular-nums`.
- Label: `--font-size-sm`, weight 600.
- Catatan konteks: `--font-size-xs`, muted — **wajib** agar angka tidak menjadi klaim tanpa periode.

### 3.13 Marquee mitra

- Full-bleed, tinggi rail `clamp(3rem, 4vw, 4.5rem)`.
- Logo PNG transparan, `max-block-size` 40 px, `1x` + `2x`, opasitas 0.9.
- Mask tepi 6% kiri/kanan.
- Kecepatan **≈44 px/detik**; durasi dihitung dari lebar track (`width / 44`).
- Jeda saat hover/fokus; **tombol Jeda** (WCAG 2.2.2) disembunyikan saat `prefers-reduced-motion: reduce` (karena tidak ada gerak).
- `aria-hidden="true"` pada salinan duplikat.

### 3.14 Band invert (CTA / footer)

- **Kelas baru** `.band--invert`, didefinisikan di `theme.css`.
- Latar `var(--color-text)`, teks `var(--color-bg)` — keduanya bertukar otomatis di light/dark tanpa token baru.
- Maksimal **satu** band invert per halaman, ditambah footer.
- Fokus di dalam band invert memakai `outline-color: var(--color-bg)`.

**Kontras:** `--color-bg` di atas `--color-text` = **17,18:1** (light) dan **16,91:1** (dark) — lolos AAA.

---

## 4. Pola Section (peta ke `blockTypes`)

| # | Section | `blockType` | Layout | Guardrail |
| --- | --- | --- | --- | --- |
| 1 | Hero | `hero_banner` | Split 1.1fr : 1fr; teks kiri, media `4/3` (mobile `16/9`) + `priority` | Eyebrow ≤5 kata; H1 ≤60 karakter; maks 2 CTA |
| 2 | Marquee mitra | `partner_showcase` (`mode: strip`) | Full-bleed rail + tombol jeda | Logo wajib punya nama & `alt` |
| 3 | Profil lembaga | `institution_intro` | Split 0.85fr : 1.15fr + grid 2×2 keunggulan | Tepat 4 poin |
| 4 | Program | `program_showcase` | Grid 3 kolom (`auto-fill minmax(300px, 1fr)`) | Deskripsi ≤130 karakter |
| 5 | Jalur Eropa | `pathway_showcase` **(baru)** | Split teks : media; 3 langkah bernomor | Maks 3 langkah; media `4/3` |
| 6 | Kredensial & statistik | `stats_cta` | 4 sel metrik hairline + panel pimpinan | 2–4 metrik, wajib catatan periode |
| 7 | Biaya | `pricing_showcase` **(baru)** | 3 kartu; satu `highlighted` | Harga dari CMS; sertakan cakupan |
| 8 | Alur pendaftaran | `enrollment_steps` **(baru)** | Grid 4 → 2 → 1 kolom dengan hairline | 4 langkah; tanpa biaya tersembunyi |
| 9 | Instruktur | `instructor_showcase` **(baru)** | Baris `auto 1fr auto` | Nama + kredensial + pengalaman |
| 10 | Testimoni | `testimonial_showcase` | Grid 2–3 kartu | Kutipan ≤240 karakter; peran wajib |
| 11 | Berita | `news_showcase` | 3 `PostCard variant="card"` | Selalu 3 kartu |
| 12 | Agenda | `event_showcase` | Daftar baris hairline | 3–4 agenda terdekat |
| 13 | Galeri | `gallery_showcase` | Grid 4 → 2 kolom; filter album | 8–12 foto; `alt` bermakna |
| 14 | FAQ | `faq_showcase` | `<details>` native, 4–6 item | 3 pertanyaan keberatan di depan |
| 15 | Kontak | `contact_section` | Split 1fr : 1fr (info + form) | Peta memakai `site_config.maps_embed_url` |
| 16 | Teks bebas | `rich_text_section` | Kolom `.prose` 680 px | — |
| 17 | CTA band | `stats_cta` (`invert: true`) | Satu baris, maksimum 1 per halaman | Tidak boleh bersamaan dengan band invert lain |
| 18 | Header halaman | `page_header` | `.band.intro` satu kolom, `max-width: 60ch` | Judul ≤50 karakter; lead ≤180 karakter |
| 19 | Visi & Misi | `vision_mission` | Grid 2 kolom (visi : misi bernomor `01–03`) | Visi 1 paragraf; misi 3–5 poin |

---

## 5. Motion

### 5.1 Gerbang (CSS-only, tanpa JS)

```css
@keyframes mtc-reveal {
	from { opacity: 0; translate: 0 12px; }
	to   { opacity: 1; translate: 0 0; }
}

@media (prefers-reduced-motion: no-preference) {
	@supports (animation-timeline: view()) {
		[data-reveal] {
			animation: mtc-reveal linear both;
			animation-timeline: view();
			animation-range: cover 5% cover 30%;
		}
	}
}
```

- Jika browser tidak mendukung `animation-timeline`, aturan tidak berlaku → konten tampil normal.
- Jika pengguna meminta reduced motion, tidak ada animasi yang masuk stylesheet.
- **Tidak ada JS pengukuran** (berbeda dari referensi yang memakai `--i`, `--n`, `--join-h`).

### 5.2 Yang diizinkan

| Gerak | Nilai | Catatan |
| --- | --- | --- |
| Reveal saat scroll | opacity 0→1, translate 12 px | Maksimum 12 px, sekali jalan |
| Hover kartu | `translate: 0 -2px` + `--shadow-card-hover` | `--transition-base` (250 ms) |
| Media hover | `scale(1.03)` | Maksimum 1.03 |
| Arrow link | geser 2 px | `--transition-fast` (150 ms) |
| Marquee | 44 px/detik | Wajib tombol jeda |
| FAQ | `<details>` native | Animasi opsional via `::details-content` |

### 5.3 Yang dilarang

- Pinning/sticky section panjang, parallax, dan scroll-hijack.
- `scale` > 1.03 pada elemen besar.
- Animasi tak terbatas selain marquee.
- Animasi yang bergantung pada ukuran elemen hasil JS.

### 5.4 Easing & durasi

| Token | Nilai | Pakai |
| --- | --- | --- |
| `--ease-out` | `cubic-bezier(0.2, 0, 0, 1)` | Semua transisi |
| `--transition-fast` | `150ms` | Warna, border, geser 2 px |
| `--transition-base` | `250ms` | Bayangan, lift kartu |
| Reveal | `linear` + timeline | Mengikuti scroll |

---

## 6. Aksesibilitas

| Area | Ketentuan |
| --- | --- |
| **Kontras teks** | ≥4,5:1 normal; ≥3:1 teks ≥24 px atau ≥18,66 px bold |
| **Kontras UI** | ≥3:1 untuk batas input, ikon, indikator fokus (`--color-field-border`, `--color-brand`) |
| **Fokus** | `:focus-visible` 2 px brand + ring 4 px `--color-brand-ring`; **jangan** menghapus outline |
| **Target sentuh** | ≥44×44 px untuk tombol, chip aksi, dan tautan navigasi |
| **Label** | Selalu terlihat; placeholder bukan pengganti label |
| **Urutan heading** | Satu `h1`; section `h2`; item `h3`; tidak melompat |
| **Landmark** | `<header>`, `<nav aria-label>`, `<main>`, `<footer>`; kolom tautan footer dibungkus `<nav aria-label>` |
| **Skip link** | Wajib, terlihat saat fokus |
| **Gambar** | `alt` deskriptif dari CMS; dekoratif → `alt=""` + `aria-hidden` |
| **Marquee** | Tombol jeda; `aria-hidden` pada duplikat |
| **Form** | `required`, `autocomplete`, error `aria-describedby`, status `role="status"` |
| **Reduced motion** | Semua gerak opt-in; tidak ada animasi saat `reduce` |
| **Print** | Animasi dimatikan; konten tetap terlihat |

---

## 7. Responsif per Komponen

| Komponen | > 1100 | ≤ 1100 | ≤ 900 | ≤ 720 | ≤ 560 |
| --- | --- | --- | --- | --- | --- |
| Grid kartu | 3 kolom | 2 kolom | 2 kolom | 2 kolom | 1 kolom |
| Hero | Split 2 kolom | Split | 1 kolom | 1 kolom | 1 kolom |
| Program | 3 kolom | 2 | 2 | 2 | 1 |
| Pricing | 3 kolom | 3 | 2 | 1 | 1 |
| Step list | 4 kolom | 2 | 2 | 2 | 1 |
| Instruktur | baris | baris | menumpuk | menumpuk | menumpuk |
| Testimoni | 3 kolom | 2 | 2 | 1 | 1 |
| Galeri | 4 kolom | 3 | 2 | 2 | 1 |
| Agenda | baris | baris | baris | kartu | kartu |
| Footer | 4 kolom | 4 | 2 | 2 | 1 |
| Marquee | full-bleed | full-bleed | full-bleed | full-bleed | full-bleed |

---

## 8. Print

```css
@media print {
	:root { color-scheme: light; }
	.site-header, .partner-marquee__toggle, .filter-bar, .theme-switcher, .skip-link { display: none; }
	.band--invert { background: none; color: var(--color-text); border-block: 1px solid var(--color-border); }
	[data-reveal] { animation: none !important; opacity: 1 !important; translate: none !important; }
	a { text-decoration: none; }
	* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
```

Aturan tambahan: `break-inside: avoid` pada kartu, tabel, dan FAQ; `@page { margin: 14mm }`.

---

## 9. Implementasi

### 9.1 `astro.config.mjs` — tambahkan serif

```js
fonts: [
	{ provider: fontProviders.google(), name: "Inter", cssVariable: "--font-body", weights: [400, 500, 600, 700], fallbacks: ["sans-serif"] },
	{ provider: fontProviders.google(), name: "Source Serif 4", cssVariable: "--font-serif", weights: [400, 500, 600], fallbacks: ["Georgia", "serif"] },
	{ provider: fontProviders.google(), name: "JetBrains Mono", cssVariable: "--font-mono", weights: [400, 500], fallbacks: ["monospace"] },
],
```

> Memakai `--font-serif` (bukan `--font-heading`) agar tidak bertabrakan dengan default `tokens.css` (`--font-heading: var(--font-body)`). Pemetaan dilakukan di `theme.css`.

### 9.2 `src/styles/theme.css` — blok final

```css
:root {
	--primary: 217.5 57.8% 32.5%;
	--primary-hover: 217.5 57.8% 25.5%;
	--primary-dark: 217.5 78% 72%;
	--primary-dark-hover: 217.5 82% 79%;

	--color-brand: light-dark(hsl(var(--primary)), hsl(var(--primary-dark)));
	--color-brand-hover: light-dark(hsl(var(--primary-hover)), hsl(var(--primary-dark-hover)));
	--color-on-brand: light-dark(#ffffff, #0a0a0a);
	--color-brand-ring: color-mix(in srgb, var(--color-brand) 30%, transparent);

	--color-brand-tint: light-dark(hsl(217.5 42% 96.5%), hsl(217.5 30% 18%));
	--color-brand-tint-border: light-dark(hsl(217.5 38% 86%), hsl(217.5 26% 33%));

	--color-field-border: light-dark(#8a8a8a, #767676);
	--color-field-border-hover: light-dark(#6b6b6b, #8a8a8a);

	--font-heading: var(--font-serif);
	--font-size-hero: clamp(2.5rem, 1.8rem + 3.4vw, 4rem);
	--font-size-section: clamp(1.5rem, 1.25rem + 1.1vw, 2rem);

	--section-space: clamp(3rem, 2rem + 3.5vw, 5.5rem);
	--card-body-padding: 1.25rem;
}

@supports not (color: light-dark(#000, #fff)) {
	:root {
		--color-brand: hsl(217.5 57.8% 32.5%);
		--color-brand-hover: hsl(217.5 57.8% 25.5%);
		--color-on-brand: #ffffff;
	}
}

.section { padding-block: var(--section-space); }
```

### 9.3 Peta file (mengikuti `AGENTS.md`)

| Kebutuhan | Lokasi |
| --- | --- |
| Route landing | `src/pages/index.astro` |
| Query + cache hint | frontmatter route (`Promise.all` + `Astro.cache.set`) |
| Hero, program, pricing, step, instruktur | `src/features/home/components/*Module/index.astro` |
| Kartu program lintas fitur | `src/components/shared/ProgramCard/index.astro` (≥3 konsumen) |
| Tombol, chip, badge | `src/components/ui/` |
| Header/footer | `src/components/layout/` |
| Shell halaman | `src/layouts/Base.astro` |
| Token override | `src/styles/theme.css` |

### 9.5 Peta collection → komponen

| Collection | Komponen / section | Catatan |
| --- | --- | --- |
| `pages` | komposisi `Blocks` per halaman | Sumber urutan section |
| `programs` | `ProgramCard`, `pricing_showcase` | `display_order`, `tuition` dari CMS |
| `testimonials` | `TestimonialCard` | Wajib `role_label` + `placement_country` |
| `partners` | marquee mitra | `name` wajib untuk `alt` |
| `gallery_items` | `gallery_showcase` | `alt` deskriptif; album dari taxonomy |
| `events` | `event_showcase` | Urut `event_date`; hanya yang akan datang |
| `posts` | `PostCard` / `news_showcase` | `entry.id` untuk URL, `entry.data.id` untuk terms |
| `faqs` | `faq_showcase` | `priority` mengatur 3 keberatan di depan |
| `instructors` | `instructor_showcase` | `credentials` + `since` wajib |
| `site_config` | hero CTA, kontak, peta, stats | Satu sumber nomor WA & URL pendaftaran |

### 9.6 Aturan konten yang mengikat

Ringkasan dari `final-new-analisa.md` §7 — wajib dipatuhi saat mengisi CMS:

1. **Satu voice: "kamu"** di seluruh halaman; jangan campur dengan "Anda".
2. **Fakta sebelum klaim:** sertakan angka (program, durasi, negara, tahun).
3. **Janji lewat penyangkalan:** "tidak ada biaya tersembunyi", "tanpa perantara".
4. **Buka biaya** atau minimal rentang + cakupannya.
5. **Satu pengakuan jujur** di halaman (batasan seleksi/penempatan).
6. **Testimoni = peran + hasil**, bukan pujian tanpa bukti.
7. **Dilarang:** superlatif tanpa bukti, klaim legal mutlak, dan copy stok.
8. **Tutup dengan ajakan bertemu**, bukan perintah mendaftar.

### 9.4 Tailwind

- Prefix `tw-`, Preflight dimatikan.
- Gunakan class lengkap di template; jangan menyusun nama dinamis.
- Pakai token (`tw-gap-[var(--spacing-6)]`) alih-alih nilai duplikat.
- Jangan `@apply` di `<style>` scoped.

---

## 10. Do / Don't

### Do

1. Gunakan `--color-brand` dan turunannya untuk **semua** aksen.
2. Bungkus setiap section dengan `.band` + `.frame`.
3. Pertahankan radius konsentris (18 = 12 + 6).
4. Buka biaya, waktu, dan syarat di halaman.
5. Gunakan `<details>` untuk FAQ dan tombol jeda untuk marquee.
6. Uji kontras setiap pasangan baru — jangan menebak.
7. Sertakan catatan periode pada setiap metrik.
8. Gunakan `tabular-nums` untuk angka.

### Don't

1. Jangan menambah aksen kedua (oranye/merah/hijau/emas). `--color-danger` hanya untuk error, bukan aksen.
2. Jangan memakai section berlatar warna aksen.
3. Jangan memakai Pliant/Reddit Sans atau display sans sensasional.
4. Jangan menaruh angka tanpa sumber.
5. Jangan memakai animasi pinning/parallax.
6. Jangan menghapus focus ring.
7. Jangan memakai `--color-muted` di atas tint gelap (4,45:1).
8. Jangan mengedit `tokens.css` atau `Base.astro` untuk retheme.

---

## 11. Checklist Review

- [ ] Semua warna berasal dari token; tidak ada hex liar.
- [ ] Tidak ada hue selain 217.5 pada aksen.
- [ ] Setiap section memakai `.band` + `.frame`; rail sejajar.
- [ ] Radius media = radius kartu − padding (konsentris).
- [ ] Kontras teks ≥4,5:1; batas input ≥3:1.
- [ ] Target sentuh ≥44 px.
- [ ] FAQ memakai `<details>`; marquee punya tombol jeda.
- [ ] Reduced motion mematikan seluruh animasi.
- [ ] Print: navigasi & tombol kontrol disembunyikan, konten terlihat.
- [ ] `bun run typecheck` lolos.
- [ ] Diperiksa di desktop ≥1200 px dan mobile ≈375 px.
- [ ] State kosong/error/404 diperiksa.
- [ ] Hanya pemeriksaan yang benar-benar dijalankan yang dilaporkan.
