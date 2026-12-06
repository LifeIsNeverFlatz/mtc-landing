# Analisa Final — Kebutuhan Proyek × Analisa Referensi

> **Dokumen ini menggabungkan dua sumber dengan bobot berbeda:**
> 1. **KEBUTUHAN (prioritas tertinggi)** — `AGENTS.md`, `CLAUDE.md`, `README.md`, serta token brand resmi di `src/styles/theme.css`.
> 2. **ANALISA (bahan pertimbangan)** — `docs/new-analisa/analisa.md` (teknis) dan `docs/new-analisa/TASTE.md` (rasa), yang menganalisis template *Kilnfield Colts*.
>
> **Aturan penggabungan:** bila keduanya bertentangan, **kebutuhan menang**. Analisa hanya boleh memengaruhi *cara*, bukan *apa*: layout, animasi, dan pola penyajian boleh diadopsi; warna brand, font, arsitektur, dan aturan konten tidak boleh diubah.
>
> **Keluaran pasangan dokumen ini:** `docs/new-analisa/new-design-system.md`.

---

## 1. Ringkasan Eksekutif

Referensi Kilnfield Colts memberi **empat pola section** yang persis menutup celah landing MTC (biaya, alur pendaftaran, profil instruktur, FAQ native) dan satu **pola rekayasa motion** yang sangat baik (gerbang 171 byte, animasi scroll opt-in). Namun referensi itu juga membawa hal-hal yang **dilarang** oleh kebutuhan proyek: palet oranye di luar brand, dua font non-proyek, color blocking per section, dan pinning scroll berbasis pengukuran JS.

Hasil penggabungan:

| Kategori | Jumlah | Sikap |
| --- | --- | --- |
| Pola diadopsi apa adanya | 5 | Diambil sebagai pola, diimplementasikan dengan token MTC |
| Pola diadaptasi | 6 | Diubah agar patuh pada brand, frame, dan aksesibilitas |
| Pola ditolak | 7 | Bertentangan dengan kebutuhan atau tidak portabel |
| Kebutuhan non-negotiable | 12 | Tidak boleh dikompromikan oleh analisa apa pun |

---

## 2. Sumber & Hierarki Keputusan

| Sumber | Isi yang mengikat | Bobot |
| --- | --- | --- |
| `AGENTS.md` | Arsitektur Astro + EmDash, aturan frontend, aturan EmDash, visual character, larangan eksplisit, review gate | **Tertinggi** |
| `CLAUDE.md` | `@AGENTS.md` (alias; tidak menambah aturan) | Tertinggi (setara) |
| `README.md` | Runtime Node, SQLite, local storage, perintah bootstrap, halaman template | Tinggi (fakta teknis) |
| `src/styles/theme.css` + `docs/DESIGN-SYSTEM.md` §3.2 | Brand primary resmi `--primary: 217.5 57.8% 32.5%` dan turunannya | **Tertinggi (branding)** |
| `docs/new-analisa/analisa.md` | Struktur, token, motion, a11y, SEO, performa referensi | Menengah (bahan) |
| `docs/new-analisa/TASTE.md` | Rasa konten, pola copy, sikap visual | Menengah (bahan) |

---

## 3. Kebutuhan Non-Negotiable (R1–R12)

### 3.1 Platform & arsitektur

| ID | Kebutuhan | Konsekuensi praktis |
| --- | --- | --- |
| **R1** | **Server-rendered**: `output: "server"`, tanpa `getStaticPaths()` untuk konten CMS | Tidak boleh memakai pola static-site; semua section dirender di route |
| **R2** | **Astro + EmDash**, bukan React/Next | Template React dari 21st.dev tidak bisa dipasang; hanya pola yang diambil |
| **R3** | **Frontend ownership**: `src/pages/` (HTTP & cache), `src/features/<feature>/components/<Screen>Module/`, `src/components/shared/`, `src/components/ui/`, `src/components/layout/`, `src/layouts/` | Setiap komponen baru wajib punya pemilik jelas; dilarang file lepas di root `components/` |
| **R4** | **Batas server/browser**: konten dibaca di frontmatter route atau modul query server-only; island hanya untuk interaksi yang benar-benar butuh | Marquee/FAQ/filter harus CSS-native atau skrip kecil, bukan framework klien |

### 3.2 Branding & visual

| ID | Kebutuhan | Konsekuensi praktis |
| --- | --- | --- |
| **R5** | **Primary color resmi**: `--primary: 217.5 57.8% 32.5%` (`#234783`), dengan `--primary-hover`, `--primary-dark`, `--primary-dark-hover` | Semua aksen memakai hue 217.5. **Dilarang** oranye/merah/hijau sebagai aksen |
| **R6** | **Satu aksen, tanpa section berwarna aksen**: "Don't add a second accent colour or coloured section backgrounds" | Color blocking oranye/pasir dari referensi **ditolak**; penggantinya tint netral dari hue brand, hanya pada panel |
| **R7** | **Tipografi**: Inter (`--font-body`) untuk body/UI; JetBrains Mono (`--font-mono`) untuk label uppercase/meta; Source Serif 4 untuk display (lihat D1) | Dilarang memakai Pliant/Reddit Sans; dilarang display sans sensasional (Bebas/Anton) |
| **R8** | **Frame tidak boleh rusak**: setiap section `.band` + isi dalam `.frame`; rail + hairline + crosshair sejajar | Referensi memakai full-bleed color block tanpa rail → harus diubah |
| **R9** | **Retheme hanya via `src/styles/theme.css`**; `tokens.css` dan `Base.astro` tidak diedit untuk retheme | Semua override warna/tipe/ritme ditulis di `theme.css` |
| **R10** | **Dark mode via `light-dark()`** pada setiap warna | Tidak boleh ada palet gelap terpisah; tidak boleh `prefers-color-scheme` manual |

### 3.3 Konten & kualitas

| ID | Kebutuhan | Konsekuensi praktis |
| --- | --- | --- |
| **R11** | **Konten nyata, bukan stok**: "Don't use stock blog copy"; jangan seed konten placeholder identik | Copy MTC harus spesifik; angka & klaim wajib terverifikasi |
| **R12** | **Review gate**: `bun run typecheck`, uji desktop+mobile, uji state kosong/error/404, laporkan hanya yang benar-benar dijalankan | Setiap perubahan UI wajib melewati gate ini |

### 3.4 Aturan EmDash yang mengikat implementasi konten

| Aturan | Detail |
| --- | --- |
| Field gambar | Objek `{ src, alt }` → render `<Image image={...} />` dari `emdash/ui` |
| ID entri | `entry.id` = slug (URL); `entry.data.id` = ULID (API seperti `getEntryTerms`, `Comments`) |
| Cache | Setiap query konten mengembalikan `cacheHint` → `Astro.cache.set(cacheHint)`; gunakan varian `*WithCacheHint` untuk settings/menu/taxonomy/widget |
| Taxonomy | Nama di query harus sama persis dengan `"name"` di seed (`"category"`, bukan `"categories"`) |
| Komentar | Komentar aktif di post detail; konfigurasi moderasi atau hapus UI + `commentsEnabled` bersamaan |

---

## 4. Ringkasan Analisis Referensi (A1–A10)

Diambil dari `analisa.md` §5–§8 dan `TASTE.md` §4–§6. Semua angka terukur.

| ID | Temuan | Bukti |
| --- | --- | --- |
| **A1** | Referensi adalah satu file HTML tanpa dependensi | 0 file JS/CSS eksternal; 105 KB HTML |
| **A2** | Motion opt-in yang benar | Gerbang 171 byte (`prefers-reduced-motion: no-preference` + `CSS.supports('animation-timeline: view()')`); 17/17 animasi dijaga `[data-8b-live]` |
| **A3** | Palet mono-aksen, kontras terjaga | 6 token; seluruh pasangan teks yang dipakai lolos AA (tertinggi 16,62:1) |
| **A4** | Skala tipe `clamp()` + label mono | 44 `clamp()`; display hingga 128 px |
| **A5** | Ritme section sangat lega | `--space-2: clamp(88px, 11vw, 160px)` |
| **A6** | Pola `fees`: 3 tingkat + pernyataan beasiswa | Biaya terbuka + rincian cakupan |
| **A7** | Pola `join`: 4 langkah bernomor | Alur pendaftaran eksplisit |
| **A8** | Pola `coaches`: 4 profil + kutipan pribadi | Nama, lisensi, tahun bergabung |
| **A9** | FAQ `<details>` native | 6 item, 0 KB JS |
| **A10** | Satu voice, fakta di atas klaim | 1.313 kata; 41% kalimat ≤10 kata; 21 konstruksi negasi; `you/your` 16× vs `we/our` 8× |

---

## 5. Matriks Keputusan

### 5.1 Diadopsi apa adanya (pola, bukan kode)

| Pola | Dari | Alasan |
| --- | --- | --- |
| **Motion gate** | A2 | Sesuai R4 (tanpa framework klien) dan sudah dipakai di mockup MTC |
| **FAQ `<details>` native** | A9 | 0 KB JS, aksesibel, patuh R4 |
| **`fees` sebagai section tersendiri** | A6 | Menutup celah "biaya tidak pernah dibuka" pada konten MTC |
| **`join` 4 langkah** | A7 | Memberi kepastian proses; tidak melanggar aturan apa pun |
| **`coaches` sebagai baris profil** | A8 | Bukti kualitas lebih kuat daripada angka alumni |

### 5.2 Diadaptasi (diubah agar patuh)

| Pola referensi | Masalah terhadap kebutuhan | Adaptasi wajib |
| --- | --- | --- |
| Color blocking per section (oranye/pasir/krem/ink) | Melanggar R6 dan merusak frame (R8) | **Hanya panel/kartu** yang diberi tint netral hue 217.5; section tetap di kanvas netral dengan rail |
| Display 128 px, uppercase, `font-stretch: 125%` | Melanggar semangat R7 (heading mengandalkan bobot/ukuran) dan berlebihan untuk institusi | Hero maksimum `4rem` (64 px), section maksimum `2rem` (32 px), tanpa `font-stretch` |
| Pliant + Reddit Sans | Bukan font proyek (R7) | Inter (body/UI) + Source Serif 4 (display) + JetBrains Mono (label) |
| Kartu bergantian warna (`nth-child`) | Aksen kedua tersirat | Boleh bergantian **tint netral** (surface / tint brand / fill), bukan warna berbeda |
| Ritme `clamp(88px, 11vw, 160px)` | Terlalu longgar untuk landing institusi dan menggeser fold | `clamp(3rem, 2rem + 3.5vw, 5.5rem)` |
| Marquee logo full-bleed | Di luar frame (R8) | Tetap full-bleed **hanya** untuk rail logo, dengan mask tepi, jeda, dan tombol henti (WCAG 2.2.2) |

### 5.3 Ditolak

| Pola | Alasan penolakan |
| --- | --- |
| Palet oranye `#ff4d1f`, pasir `#ece6d8`, krem `#f6f3ec` | R5/R6 — bukan brand MTC |
| Font Pliant & Reddit Sans | R7 — bukan pipeline font proyek |
| `100vh` pinning + `animation-range` berbasis ukuran JS (`--i`, `--n`, `--squads-deck-h`, `--join-h`) | Tidak portabel ke Astro server-rendered; menambah JS pengukuran yang tidak perlu (R4) |
| Efek "dek kartu" (`squads-deal`) | Bergantung JS pengukuran; nilai tinggi, risiko tinggi |
| Hotlink Unsplash, `action="#"`, `og:image` placeholder | Tidak layak produksi (analisa §11 P0) |
| Harga hardcoded di markup | Bertentangan dengan model konten EmDash (R1/R11) |
| Nama token generik `--color-1…6` | R9 — proyek memakai token semantik di `tokens.css`/`theme.css` |

---

## 6. Keputusan Desain yang Mengikat (D1–D8)

| ID | Keputusan | Alasan | Cara membatalkan (jika klien menolak) |
| --- | --- | --- | --- |
| **D1** | **Display memakai Source Serif 4**, body/UI tetap Inter | `AGENTS.md` mengizinkan serif humanis (Source Serif disebut eksplisit); mockup yang disetujui klien memakainya | Set `--font-heading: var(--font-body)` di `theme.css` — satu baris, tanpa perubahan lain |
| **D2** | **Satu aksen**: brand blue; tint diturunkan dari hue 217.5 | R5/R6 | Tidak ada opsi; ini branding |
| **D3** | **Dark band** (`.band--invert`) maksimal **satu per halaman** + footer | Memberi penekanan CTA tanpa melanggar larangan section berwarna aksen | Hapus `.band--invert` dari halaman; token tetap |
| **D4** | **Motion hanya reveal** (opacity + translate ≤ 24 px) dengan gerbang CSS; tanpa pinning | R4 + A2 | Tidak ada animasi sama sekali; konten tetap tampil |
| **D5** | **QA native `<details>`** untuk FAQ | A9 | — |
| **D6** | **Tiga blok konten baru** + satu blok jalur: `pricing_showcase`, `enrollment_steps`, `instructor_showcase`, `pathway_showcase` | A6–A8 + kebutuhan jalur Eropa MTC | Bisa ditunda; halaman tetap berfungsi tanpa blok tersebut |
| **D7** | **Nomor & klaim wajib bersumber**; angka tanpa sumber ditandai dan tidak dipublikasikan | R11 | — |
| **D8** | **Formulir butuh endpoint nyata**; tanpa itu tombol dinonaktifkan, bukan `action="#"` | Analisa §11 P0 | — |

---

## 7. Konten: Kebutuhan yang Diprioritaskan

### 7.1 Aturan voice (dari TASTE, diselaraskan dengan kebutuhan)

| Aturan | Contoh penerapan untuk MTC |
| --- | --- |
| Fakta sebelum klaim | "5 program, 3 bulan, 120+ alumni" — bukan "program unggulan" |
| Janji lewat penyangkalan | "Tidak ada biaya tersembunyi", "Tanpa perantara" |
| Satu voice: **"kamu"** | Hilangkan campuran "Anda"/"kamu" dari situs lama |
| Buka angka | Durasi, jumlah negara, tahun berdiri, rasio penempatan |
| Satu pengakuan jujur | Mis. "Tidak semua lulusan langsung berangkat; seleksi bergantung mitra" |
| Testimoni = peran + hasil | Nama, program, negara, durasi — bukan pujian kosong |
| Tutup dengan ajakan bertemu | "Konsultasi dulu, tanpa biaya" |

### 7.2 Larangan copy

- Superlatif tanpa bukti (*terbaik, terdepan, nomor satu*).
- Klaim legal mutlak ("100% legal") tanpa dokumen pendukung.
- Copy stok ("Welcome to…", "Stay tuned…").
- Mencampur tiga sapaan dalam satu halaman.

### 7.3 Empat celah konten yang wajib ditambal

| Celah | Bukti dari analisa MTC | Section solusi |
| --- | --- | --- |
| Biaya & paket | Situs lama tidak pernah menyebut biaya | `pricing_showcase` |
| Alur pendaftaran | Tidak ada langkah eksplisit | `enrollment_steps` |
| Profil instruktur | Tidak ada nama/pengalaman | `instructor_showcase` |
| Keberatan calon siswa | FAQ menjawab sebagian, tidak proaktif | Blok pembuka `faq_showcase` (varian "objections") |

---

## 8. Dampak ke EmDash

### 8.1 Blok konten final

**14 blok yang sudah ada** (`docs/structru-emdashcms.md` §4.3) tetap berlaku. Ditambah **4 blok baru**:

| Blok baru | Field utama | Dipakai di |
| --- | --- | --- |
| `pricing_showcase` | `eyebrow`, `heading`, `intro`, `tiers` (repeater: `name`, `audience`, `price`, `period`, `inclusions`, `highlighted`), `bursary_note`, `cta_label`, `cta_url` | Home, `/programs` |
| `enrollment_steps` | `eyebrow`, `heading`, `intro`, `steps` (repeater: `title`, `description`), `cta_label`, `cta_url` | Home, `/contact-us` |
| `instructor_showcase` | `eyebrow`, `heading`, `intro`, `limit`, `only_featured` | Home, `/about-us` |
| `pathway_showcase` | `eyebrow`, `heading`, `intro`, `steps` (3), `media` (image), `cta_label`, `cta_url` | Home |

### 8.2 Collection pendukung

| Collection | Field kunci | Catatan |
| --- | --- | --- |
| `instructors` | `name`, `role`, `credentials`, `since`, `quote`, `photo` | Baru; dipakai `instructor_showcase` |
| `programs` | tambah `tuition`, `tuition_period`, `inclusions` (repeater) | Menutup celah biaya |
| `faqs` | tambah `priority` (integer) | Mengatur 3 pertanyaan keberatan di depan |

---

## 9. Risiko & Pertanyaan Terbuka

| # | Risiko | Dampak | Mitigasi |
| --- | --- | --- | --- |
| 1 | Source Serif 4 belum dimuat di `astro.config.mjs` | D1 gagal render (jatuh ke Georgia) | Tambahkan entri font `cssVariable: "--font-serif"` sebelum implementasi |
| 2 | `--color-border-strong` (#d4d4d4) hanya 1,48:1 — di bawah 3:1 untuk batas input | Gagal WCAG 1.4.11 | Pakai token baru `--color-field-border` (#8a8a8a / #767676) |
| 3 | Biaya & durasi MTC belum dikonfirmasi | Tidak bisa mengisi `pricing_showcase` | Konfirmasi sebelum seed; jangan mengarang angka |
| 4 | Ejaan CEO (`Miasta`/`Miasa`) dan nomor WA ganda | Inkonsistensi konten | Kunci satu nilai di `site_config` |
| 5 | Komentar aktif tanpa moderasi | Spam/risiko reputasi | Konfigurasi moderasi atau matikan bersamaan |
| 6 | Motion scroll diuji hanya di Chromium | Perilaku Safari/Firefox belum diketahui | Uji manual; fallback statis sudah aman |

---

## 10. Checklist Implementasi

**Sebelum menulis komponen**

- [ ] `theme.css` berisi token brand + tint + field border + tipe display.
- [ ] `astro.config.mjs` memuat Source Serif 4 sebagai `--font-serif`.
- [ ] `seed/seed.json` memuat 4 blok baru + collection `instructors` + field biaya.

**Saat menulis**

- [ ] Setiap section memakai `.band` + `.frame`.
- [ ] Tidak ada warna di luar hue 217.5.
- [ ] Semua gambar via `<Image image={...} />`.
- [ ] Setiap route memanggil `Astro.cache.set(cacheHint)`.
- [ ] FAQ memakai `<details>`; marquee punya tombol henti.

**Sebelum menyerahkan**

- [ ] `bun run typecheck` lolos.
- [ ] Desktop (≥1200 px) dan mobile (≈375 px) diperiksa.
- [ ] State kosong, error, dan 404 diperiksa.
- [ ] Kontras setiap pasangan teks ≥ 4,5:1 (≥ 3:1 untuk teks besar dan batas UI).
- [ ] Laporan hanya memuat pemeriksaan yang benar-benar dijalankan.

---

## 11. Kesimpulan

Analisa referensi memberi **bentuk**, kebutuhan proyek memberi **batas**. Lima pola diadopsi, enam diadaptasi, tujuh ditolak — dan setiap penolakan punya alasan yang bisa ditunjuk pada `AGENTS.md` atau aturan brand, bukan selera.

Yang paling berharga dari referensi bukan tampilannya, melainkan **disiplinnya**: membuka hal yang biasanya disembunyikan (biaya, alur, orang di balik pelatihan) dan menggerakkan halaman hanya ketika pembaca membutuhkannya.
