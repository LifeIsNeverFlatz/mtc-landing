# Alasan Pemilihan Arah Desain — Swiss Editorial Hospitality

> **Dokumen ini mencatat dasar pemilihan arah desain landing page MTC Internasional ("Swiss Editorial Hospitality")** agar selaras dengan:
> - Standar proyek pada [AGENTS.md](../AGENTS.md), [tokens.css](../src/styles/tokens.css), dan [theme.css](../src/styles/theme.css)
> - Hasil riset konten pada [analisa.md](./analisa.md)
> - Arsitektur EmDash CMS pada [structru-emdashcms.md](./structru-emdashcms.md)

---

## Ringkasan Arah Terpilih

**Swiss Editorial Hospitality** memadukan kewibawaan institusi pendidikan perhotelan Swiss (seperti EHL dan Les Roches) dengan kerangka *framed editorial* bawaan EmDash di proyek ini (`.frame`, `.band`, garis rail tipis, kanvas *off-white* bersih, satu warna aksen `--color-brand`, serta tipografi **Inter** + label **JetBrains Mono**).

---

## 1. Alasan Kesesuaian dengan `AGENTS.md`

Proyek `mtc-landing` memiliki aturan visual dan arsitektur yang ketat di `AGENTS.md`. Arah **Swiss Editorial Hospitality** memenuhi seluruh standar tersebut secara langsung tanpa perlu merombak sistem desain bawaan:

| Aturan di `AGENTS.md` | Kesesuaian dengan *Swiss Editorial Hospitality* |
| --- | --- |
| **Jangan rusak frame** (*"new sections should be `.band` elements with their content in a `.frame`, so the rails and rules line up"*) | Setiap section landing page (`hero_banner`, `partner_showcase`, `institution_intro`, `program_showcase`, `stats_cta`, `testimonial_showcase`, `news_showcase`, `event_showcase`, `gallery_showcase`, `contact_section`) dibungkus `.band` + `.frame`, sehingga dua garis rail vertikal dan *crosshair* di tepi section tetap sejajar dari atas sampai footer. |
| **Palet netral + maksimal 1 warna aksen** (*"Don't add a second accent colour or coloured section backgrounds. If the site needs a colour, it goes in `--color-brand`"*) | Kanvas tetap *off-white* (`--color-bg`), permukaan kartu putih (`--color-surface`), teks gelap (`--color-text`), tanpa warna latar section yang ramai. Identitas MTC cukup diterapkan lewat **1 warna aksen** (`--color-brand`, `--color-brand-hover`, `--color-on-brand`) dengan `light-dark()` di `src/styles/theme.css`, sehingga mode terang dan gelap otomatis selaras. |
| **Tipografi Inter + JetBrains Mono, tanpa display font sensasional** (*"Don't replace Inter with a display sans (Bebas, Anton, etc.). Headings rely on weight and size, not novelty faces"*) | Gaya *Swiss Editorial* mengandalkan hierarki ukuran & bobot (**Inter** dengan `--font-size-display` dan tracking rapat) dipadu label uppercase kecil **JetBrains Mono** (`.eyebrow`) untuk penanda section seperti `KULIAH SINGKAT, CEPAT KERJA`, `PROGRAM KAMI`, dan `MITRA GLOBAL`. |
| **Kartu putih berbingkai halus & sudut konsentris** (`--radius-xl` 18px = `--radius-lg` 12px + `--card-padding` 6px) | Kartu 5 Program, Berita, dan Testimoni langsung memanfaatkan sistem kartu & bayangan bawaan (`--shadow-card`, `--shadow-card-hover`) tanpa menciptakan sistem kartu terpisah. |
| **Menjaga layout artikel 3 kolom di desktop** | Transisi dari Landing Page (`/`) ke halaman artikel verifikasi & kemitraan (`/posts/[slug]`) tetap terasa satu keluarga desain yang utuh. |
| **Retheme cukup lewat `src/styles/theme.css`** (jangan edit `tokens.css` atau `Base.astro` untuk retheme) | Seluruh penyesuaian token warna/radius ditempatkan terpusat di `src/styles/theme.css`; layout sederhana memakai utility Tailwind `tw-` dan scoped CSS seperlunya. |
| **Pemisahan route, feature module, dan shared components** | Setiap `.band` terpetakan rapi ke `blockTypes` EmDash di `structru-emdashcms.md` dan penempatan `src/pages/`, `src/features/<feature>/`, `src/components/shared/`, serta `src/components/ui/`. |

---

## 2. Alasan Strategis Mengapa Sangat Sesuai untuk MTC Internasional

Berdasarkan analisis konten di [analisa.md](./analisa.md) dan skema CMS di [structru-emdashcms.md](./structru-emdashcms.md), terdapat **4 alasan bisnis dan audiens** mengapa arah ini paling tepat:

1. **Menaikkan Kelas Persepsi Brand (*Trust Upgrade*):**  
   MTC sudah memiliki bukti kredibilitas internasional yang nyata (Casa College Cyprus, Tayga Group Turki, Zenz Global Montenegro, kunjungan Delegasi Walikota Darwin, serta sinergi P3MI). Namun kemasan website lama masih terasa seperti brosur promosi yang terburu-buru. Gaya *Swiss Editorial Hospitality* langsung menyetarakan citra MTC dengan sekolah perhotelan bertaraf internasional.
2. **Menjawab Dua Audiens Sekaligus (Orang Tua & Calon Siswa):**
   - **Orang tua / wali** memerlukan ketenangan, kerapian, dan jaminan legalitas resmi sebelum memberi restu. Struktur presisi, ruang napas lega, dan *trust strip* mitra/P3MI langsung di bawah hero membangun kepercayaan sejak detik pertama.
   - **Calon siswa (usia 18–25, lulusan SMA/SMK)** membutuhkan informasi cepat tentang *"Kuliah Singkat, Cepat Kerja"*, pilihan 5 program, bukti alumni berangkat ke luar negeri, serta akses cepat ke `Daftar Online` dan `WhatsApp`. Label mono dan kartu yang mudah dipindai membuat pesan inti langsung tertangkap.
3. **Sangat Ramah untuk Aset Foto Dokumentasi Asli Kampus:**  
   Desain *full-bleed dark luxury* sangat bergantung pada foto iklan studio beresolusi tinggi; jika diisi foto dokumentasi biasa, tampilannya mudah terlihat janggal. Sebaliknya, pada gaya *Swiss Editorial* dengan kartu putih berbingkai halus dan media inset (`--radius-lg` + `--card-padding`), **foto praktik nyata siswa di kampus Denpasar justru tampil jujur, tajam, dan autentik**.
4. **Tahan Lama & Mudah Dikelola Admin EmDash CMS:**  
   Karena setiap section terikat pada pola `.band` yang disiplin dan sumber data tunggal di EmDash CMS (`programs`, `testimonials`, `partners`, `posts`, `events`, `gallery_items`, `faqs`, `site_config`), tim admin dapat menambah atau memperbarui konten kapan saja melalui `/_emdash/admin` tanpa merusak keharmonisan tampilan halaman.

---

## 3. Referensi Desain & Gambaran Visual

### A. Referensi Website Nyata
- **Kewibawaan Institusi Hospitality, Katalog Program & Jalur Global:**
  - **EHL Hospitality Business School (Lausanne, Swiss):** https://www.ehl.edu/ — referensi ketenangan ruang kosong, hirarki reputasi & statistik, serta keseimbangan konten untuk calon mahasiswa dan orang tua.
  - **Les Roches Global Hospitality Education:** https://www.lesroches.edu/ — referensi pengemasan jalur karir internasional, kemitraan industri, dan penggunaan aksen warna yang terkendali.
  - **Glion Institute of Higher Education:** https://www.glion.edu/ — referensi fotografi hospitality kelas bintang lima dan ritme section yang tenang.
  - **Swiss Hotel Management School (SHMS):** https://www.shms.com/ — referensi pemetaan program vokasi/manajemen perhotelan, alumni, dan agenda kampus.
- **Kerangka *Editorial Framed Grid* (Garis Rail, `.band`, Kartu & Tipografi):**
  - **EmDash CMS & Template Proyek Ini:** https://emdashcms.com/ dan preview bawaan pada [README.md](../README.md) — pola kanvas *off-white*, 2 garis rail vertikal, *crosshair* di pertemuan `.band`, kartu putih 1px ring, serta kombinasi **Inter** + **JetBrains Mono**.

### B. Alur Visual Landing Page (`/`) dari Atas ke Bawah

```text
+======================================================================+
| HEADER STICKY: [Logo MTC]   Home  About  Program  Blog  Gallery  ... |
|                             [Search ⌘K]              [Daftar Online] |
+======================================================================+
| ┼ BAND 1 — HERO EDITORIAL SPLIT (hero_banner)                      ┼ |
|   Kiri:                                Kanan:                        |
|   KULIAH SINGKAT, CEPAT KERJA (mono)   +--------------------------+  |
|   MTC Internasional (Display H1)       |  Foto autentik praktik   |  |
|   Gerbang Karir Global Perhotelan      |  siswa hospitality Bali  |  |
|   & Spa Berstandar Internasional.      |  (radius konsentris)     |  |
|   [Daftar Online]  [Konsultasi WA]     +--------------------------+  |
+----------------------------------------------------------------------+
| ┼ BAND 2 — TRUST STRIP MITRA GLOBAL (partner_showcase)             ┼ |
|   MITRA & JALUR RESMI INTERNASIONAL (mono eyebrow)                   |
|   [Casa College]  [Tayga Group]  [Zenz Global]  [P3MI]  [Mitra...]   |
+----------------------------------------------------------------------+
| ┼ BAND 3 — PROFIL & 4 KEUNGGULAN (institution_intro)               ┼ |
|   Kiri: Foto + Caption CEO (I Putu Miasta)                           |
|   Kanan: "Gerbang Karir Global" + narasi singkat + grid 2x2:         |
|          [01 Top Instructors]    [02 Mitra Industri Luas]            |
|          [03 Penempatan Resmi]   [04 Mahir Bahasa Asing]             |
+----------------------------------------------------------------------+
| ┼ BAND 4 — KATALOG 5 PROGRAM (program_showcase)                    ┼ |
|   TENTUKAN PILIHANMU / PROGRAM KAMI                 Lihat Semua ->   |
|   [Card: Housekeeping]  [Card: F&B Service]  [Card: Bartending]      |
|   [Card: Culinary]      [Card: Spa Therapist]                        |
|   *Kartu putih: foto inset + label mono (durasi) + 1 kalimat         |
|    + prospek utama + link detail                                     |
+----------------------------------------------------------------------+
| ┼ BAND 5 — DATA & INFO PENDAFTARAN (stats_cta)                     ┼ |
|   BIARKAN DATA YANG BERBICARA                                        |
|   [ 120+ Alumni ]   [ Penempatan Luar Negeri ]   [ Info WA: 0823.. ] |
+----------------------------------------------------------------------+
| ┼ BAND 6 — TESTIMONI ALUMNI EDITORIAL (testimonial_showcase)       ┼ |
|   MEREKA TELAH MEMBUKTIKAN                                           |
|   Kartu kutipan besar bersih: foto + nama + chip "Turki • 3 Bulan"   |
|   + kutipan alumni (Bisma, Ratih, Ika, Herkualianus, Dika)           |
+----------------------------------------------------------------------+
| ┼ BAND 7 — BERITA VERIFIKASI & AGENDA (news + events)              ┼ |
|   MTC EVENT & NEWS (3 kartu berita: Casa College, Darwin, Turki)     |
|   UPCOMING EVENTS (daftar agenda rapi dengan tanggal mono di kiri)   |
+----------------------------------------------------------------------+
| ┼ BAND 8 — GALERI KAMPUS & LOKASI DENPASAR                         ┼ |
|   Grid foto bersih kegiatan praktik -> Peta Kampus Denpasar + CTA    |
+----------------------------------------------------------------------+
| FOOTER: Identitas MTC | Menu Eksplorasi | 5 Program | Kontak & Tema  |
+======================================================================+
```

### C. Opsi 1 Warna Aksen (`--color-brand`) di `src/styles/theme.css`
Sesuai aturan satu warna aksen di `AGENTS.md`, berikut 3 kandidat warna yang paling selaras dengan nuansa *Swiss Editorial Hospitality*:
1. **Deep Hospitality Navy** (`light-dark(#162C46, #93C5FD)`) — klasik, paling berwibawa, dekat dengan karakter EHL/Les Roches dan kuat membangun kepercayaan orang tua.
2. **Balinese Deep Teal / Emerald** (`light-dark(#0F5C55, #5EEAD4)`) — segar, elegan, membawa nuansa kehangatan hospitality & spa Bali.
3. **Charcoal Ink / Monokrom Bawaan** (`light-dark(#171717, #FAFAFA)`) — paling editorial dan minimalis; warna foto praktik & logo mitra menjadi pusat aksen visual alami.
