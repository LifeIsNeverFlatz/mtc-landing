# Hasil Riset Konten Website — MTC Internasional (`https://mtcinternasional.com/`)

> **Ruang Lingkup Riset:** Audit menyeluruh atas peta halaman, struktur section tiap halaman, isi konten di dalam setiap section, serta **taste (cita rasa konten)** dari website `https://mtcinternasional.com/`. Seluruh analisis dibatasi secara ketat pada aspek **isi konten** (tidak membahas layouting, desain visual, maupun design system).

---

## Ringkasan Eksekutif

**MTC Internasional** (*Mitra Training Center Internasional*, resmi berdiri 15 September 2023 di Pedungan, Denpasar Selatan, Bali) adalah Lembaga Pelatihan Kerja (LPK) bidang perhotelan, pariwisata, kuliner, dan spa dengan positioning utama **"Kuliah Singkat, Cepat Kerja"** dan **"Gerbang Karir Global"**.

Dari hasil penelusuran seluruh navigasi, tautan internal, serta `wp-sitemap.xml`, ditemukan dua lapisan halaman pada domain `mtcinternasional.com`:
- **13 halaman konten aktif MTC Internasional** (5 halaman utama pada menu navigasi, 4 halaman detail program yang ditautkan dari Home, dan 4 halaman detail artikel blog), ditambah halaman arsip kategori/tag standar serta 1 tautan pendaftaran eksternal/subdomain.
- **Sisa halaman demo template WordPress** (32 halaman statis/plugin + 17 halaman kursus + 17 halaman pelajaran demo) yang tidak terhubung di menu navigasi utama, tetapi masih berstatus *published* dan terindeks di sitemap.

---

## 1. Daftar Seluruh Halaman Website (`mtcinternasional.com`)

### A. Halaman Utama (Terhubung di Menu Navigasi)
| No | Nama Halaman | URL | Peran Konten |
| --- | --- | --- | --- |
| 1 | **Home** | `https://mtcinternasional.com/` | Halaman depan utama, ringkasan profil, program, testimoni, data alumni, berita, agenda, mitra, galeri, dan lokasi |
| 2 | **About Us** | `https://mtcinternasional.com/about-us/` | Profil lembaga, tanggal berdiri, visi & misi, daftar 5 program, dan testimoni alumni |
| 3 | **Blog** | `https://mtcinternasional.com/blog/` | Indeks seluruh artikel berita, kemitraan internasional, dan kegiatan seleksi |
| 4 | **Gallery** | `https://mtcinternasional.com/gallery/` | Kumpulan dokumentasi foto kegiatan kampus dan praktik |
| 5 | **Contact Us** | `https://mtcinternasional.com/contact-us/` | Ajakan konsultasi, formulir pesan, dan peta lokasi |

### B. Halaman Detail Program (Ditautkan dari Section "PROGRAM KAMI" di Home)
| No | Nama Halaman | URL | Catatan |
| --- | --- | --- | --- |
| 6 | **Housekeeping** | `https://mtcinternasional.com/housekeeping/` | Detail program tata graha, prospek karir, galeri, testimoni |
| 7 | **Program Food and Beverage Service** | `https://mtcinternasional.com/program-food-and-beverage-service/` | Detail program F&B Service (memiliki kekeliruan copy-paste prospek karir & judul dari Housekeeping) |
| 8 | **Program Culinary** | `https://mtcinternasional.com/program-culinary/` | Detail program tata boga/kuliner, prospek karir, galeri, testimoni |
| 9 | **Program Spa Therapyst** | `https://mtcinternasional.com/spa-therapyst/` | Detail program terapis spa (URL mengandung typo `therapyst`; heading utama tertulis `PROGRAM HOUSEKEEPING`) |

> **Catatan:** Pada halaman *About Us* tercantum program ke-5 yaitu **BARTENDING**, namun tidak memiliki halaman detail tersendiri maupun tautan dari Home.

### C. Halaman Detail Artikel Blog (4 Artikel Aktif)
| No | Judul Artikel | Tanggal Publikasi | URL |
| --- | --- | --- | --- |
| 10 | **MTC INTERNATIONAL BALI × CASA COLLEGE CYPRUS INTERNATIONAL HOSPITALITY EDUCATION & GLOBAL CAREER PATHWAY** | 28 Mei 2026 | `https://mtcinternasional.com/mtc-international-bali-x-casa-college-cyprus-international-hospitality-education-global-career-pathway/` |
| 11 | **Final Interview Montenegro di MTC Internasional** | 29 Desember 2025 | `https://mtcinternasional.com/final-interview-montenegro-di-mtc-internasional/` |
| 12 | **Pertanda Apa? User dan Walikota Darwin datang Ke MTC!** | 29 Desember 2025 | `https://mtcinternasional.com/pertanda-apa-user-dan-walikota-darwin-datang-ke-mtc/` |
| 13 | **Perkuat Sinergi Global, GM Tayga Group Turki dan P3MI Lakukan Verifikasi Resmi di MTC Internasional** | 29 Desember 2025 | `https://mtcinternasional.com/perkuat-sinergi-global-gm-tayga-group-turki-dan-p3mi-lakukan-verifikasi-resmi-di-mtc-internasional/` |

### D. Halaman Arsip Taksonomi & Tautan Pendaftaran
- **Arsip Kategori Blog:** `/category/event/`, `/category/digital-marketing/`, `/category/online-course/`, `/category/uncategorized/`
- **Arsip Tag Blog:** `/tag/featured/`, `/tag/final-interview/`, `/tag/p3mi/`, `/tag/tayga/`, `/tag/verifikasi/`
- **Tautan Pendaftaran (CTA "Daftar Online"):**
  - Header global mengarah ke subdomain `https://mymtc.mtcinternasional.com/register` *(saat riset dilakukan, endpoint ini mengembalikan respons `404: Oops! The requested resource was not found`)*.
  - Hero Home & halaman program mengarah ke Google Forms (`docs.google.com/forms/...` dan `forms.gle/J7xnLrJRk5d6ZJRD9`).

### E. Halaman Sisa Demo Template (Terindeks di Sitemap, Tidak Ada di Navigasi)
Berdasarkan `wp-sitemap.xml`, terdapat halaman bawaan tema/plugin (Kadu Theme, Tutor LMS, WooCommerce) yang masih berstatus publik tetapi berisi konten dummy dan bukan konten MTC Internasional:
- **Halaman demo tema (16 halaman):** `/home-2/`, `/home-3/`, `/home-4/`, `/about-two/`, `/about-three/`, `/pricing/` (berisi paket fiktif `$85/months` & `info@example.com`), `/blog-grid/`, `/event/` & `/event/event-details/` (berisi *Lorem ipsum* & alamat San Jose), `/instructor/` & `/instructor/single-instructor/` (berisi instruktur fiktif *Thomas Willim* & *Glen Willim*), `/courses/`, `/courses-1/`, `/courses-2/`, `/courses-3/`, `/sample-page-2/`.
- **Halaman demo LMS & Toko (16 halaman duplikat):** `/dashboard/`, `/dashboard-2/`, `/student-registration/`, `/student-registration-2/`, `/instructor-registration/`, `/instructor-registration-2/`, `/cart/`, `/cart-2/`, `/cart-3/`, `/checkout/`, `/checkout-2/`, `/checkout-3/`, `/shop/`, `/shop-2/`, `/my-account/`, `/my-account-2/`.
- **Konten demo LMS:** 17 halaman kursus IT/Web Development/Digital Marketing (`/courses/...`) beserta 17 halaman pelajaran demo Excel (`/lessons/...`).

---

## 2 & 3. Daftar Section dan Isi Konten di Setiap Halaman

### Komponen Global (Muncul di Seluruh Halaman Aktif)

#### A. Section Header & Navigasi Global
- **Info Kontak Atas:**
  - Email: `info@mtcinternasional.com`
  - Telepon: `0823-3939-3787` *(catatan: atribut tautan masih mengarah ke nomor dummy `tel:+(000) 1235 56958`)*
- **Menu Navigasi Utama:** `Home` | `About Us` | `Blog` | `Gallery` | `Contact Us`
- **Fitur Pencarian:** Kolom pencarian dengan placeholder `Search Etc..` / `Search Keywords..` dan tombol `search`.
- **CTA Utama Header:** Tombol `Daftar Online` (mengarah ke `https://mymtc.mtcinternasional.com/register`).

#### B. Section Footer Global
- **Blok Contact Info:**
  - Judul: `contact info`
  - Alamat: `Jl. Pulau Moyo Gg. Taman Suci, Pedungan, Denpasar Selatan, Kota Denpasar, Bali 80222`
  - Telepon: `0823-4249-6889` *(berbeda dengan nomor di Header)*
  - Email: `info@mtcinternasional.com`
- **Blok Tautan Cepat (2 kelompok daftar link):**
  - Kelompok 1: `contact us`, `gallery`, `news & articles`, `FAQ's`, `coming soon`, `sign in/registration`
  - Kelompok 2: `about`, `course`, `instructor`, `events`
  - *(Catatan: seluruh 10 tautan di footer belum terhubung ke URL tujuan dan hanya berisi `#`.)*
- **Blok Newsletter:**
  - Judul: `subscribe newsletter`
  - Teks sisa template: `Awesome hexagon themed stream pack, You can change hexagon`
  - Subteks: `Get updates On New Courses and News`
- **Baris Hak Cipta:** `© 2023 MTC Internasional- All Rights Reserved`

---

### Halaman 1: Home (`https://mtcinternasional.com/`)

Halaman Home memiliki **12 section konten** (di luar Header dan Footer global), dengan urutan dari atas ke bawah sebagai berikut:

#### 1. Hero Banner
- **Label / Eyebrow:** `Kuliah Singkat Cepat Kerja`
- **Judul Utama:** `MTC Internasional`
- **Deskripsi:**
  > *"MTC Internasional adalah lembaga pelatihan vokasi terdepan yang berfokus mencetak tenaga kerja profesional di industri perhotelan, pariwisata, dan spa. Kami tidak hanya mengajarkan keterampilan teknis, tetapi juga membentuk karakter dan mentalitas juara."*
- **CTA:** `Daftar Online` (mengarah ke Google Forms pendaftaran)
- **Daftar Media Sosial:** `facebook`, `Instagram`, `Tiktok` *(ketiganya masih mengarah ke `#`)*
- **Kontrol Slider:** `prev` / `next` (hanya berisi 1 slide aktif)

#### 2. Tentang Singkat / Pengenalan Lembaga ("Gerbang Karir Global")
- **Keterangan Foto/Tokoh:** `Mr i Putu Miasta ( CEO MTC Internasional` *(tanpa tanda kurung tutup)*
- **Label / Eyebrow:** `Innovates Knowledge and Skills`
- **Judul:** `MTC INTERNASIONAL : GERBANG KARIR GLOBAL`
- **Deskripsi:**
  > *"Melalui kurikulum berstandar industri dan jaringan kemitraan strategis hingga ke luar negeri (seperti Casa College, Cyprus), kami berkomitmen mewujudkan visi "Kuliah Singkat, Kerja Cepat". Kami hadir untuk menjembatani talenta muda Indonesia menuju kesuksesan karir di kancah internasional."*
- **4 Poin Keunggulan:**
  1. `Top Instructors`
  2. `Mitra Industri Luas`
  3. `Penempatan Kerja`
  4. `Mahir Bahasa Asing`
- **CTA:** `find out more` *(mengarah ke `#`)*

#### 3. Judul & Daftar Program ("PROGRAM KAMI")
- **Label / Eyebrow:** `Tentukan Pillihanmu` *(typo pada kata "Pillihanmu")*
- **Judul:** `PROGRAM KAMI`
- **4 Kartu Program:**
  1. **HOUSEKEEPING**
     - Deskripsi: *"Kuasai seni tata graha untuk memastikan kebersihan dan kenyamanan hotel bintang lima."*
     - CTA: `Read More` → `/housekeeping/`
  2. **FOOD & BEVERAGE SERVICE**
     - Deskripsi: *"Jadi pelayanan restoran dengan keahlian penyajian makanan&minuman profesional."*
     - CTA: `Read More` → `/program-food-and-beverage-service/`
  3. **CULINARY**
     - Deskripsi: *"Ubah bahan mentah menjadi mahakarya kuliner dengan standar dapur profesional global."*
     - CTA: `Read More` → `/program-culinary/`
  4. **SPA THERAPYST**
     - Deskripsi: *"Berikan relaksasi dan perawatan tubuh terbaik sebagai terapis spa bersertifikasi internasional."*
     - CTA: `Read More` → `/spa-therapyst/`

#### 4. Testimoni Alumni ("Mereka Telah Membuktikan!")
- **Label / Eyebrow:** `testimonial`
- **Judul:** `Mereka Telah Membuktikan!`
- **Paragraf Pengantar:**
  > *"Kesuksesan sejati kami adalah pencapaian para alumni. Dengarkan langsung kisah inspiratif dari mereka yang telah membuktikan bahwa visi "Kuliah Singkat, Kerja Cepat" benar-benar terwujud. Mereka adalah bukti nyata bagaimana MTC Internasional menjadi jembatan untuk meraih karir impian di panggung global."*
- **CTA:** `find out more` *(mengarah ke `#`)*
- **5 Kutipan Testimoni Alumni:**
  1. **Bisma** (*Alumni Housekeeping*): *"MTC is amazing! The housekeeping training provided me with incredible skills, and the facilities were top-notch. I even got the opportunity to work in Turkey, which made my experience with MTC truly unforgettable and a game-changer for my career!"*
  2. **Herkualianus Jahung** (*Alumni Housekeeping*): *"Lembaga pelatihan yang bagus bukan cuma ngasih sertifikat, tapi juga skill yang langsung bisa kamu pakai di dunia kerja. Tempat di mana kamu belajar dari praktik nyata, bukan cuma teori doang. Dan di MTC Internasional semua itu ada."*
  3. **Dika Sandi** (*Alumni Bartending*): *"Bukan sekadar teori, tapi pengalaman nyata yang bisa langsung diaplikasikan. Lembaga pelatihan yang berkualitas adalah yang fokus membekali peserta dengan skill praktis dan siap pakai di dunia kerja."*
  4. **Ratih Juliantini** (*Alumni Spa Therapist*): *"Thanks to MTC Internasional Spa Therapist Training, I’ve gained amazing skills and had the chance to work in Turkey, taking my expertise to a whole new level in the global spa scene!"*
  5. **Ika** (*Alumni Spa Therapist*): *"Thank you MTC Internasional only 3 months i can go to Turkey."*

#### 5. Data & Info Pendaftaran ("Biarkan Data yang Berbicara")
- **Judul:** `Biarkan Data yang Berbicara`
- **Subjudul / Kontak:** `Info Pendaftaran` — `082342496889` *(tautan WhatsApp `wa.me/6282342496889`)*
- **2 Metrik Statistik:**
  - `120` — `Alumni`
  - `120` — `Terserap Industri Luar Negeri`

#### 6. Berita & Artikel Terbaru ("MTC Event & News")
- **Label / Eyebrow:** `Our Blog`
- **Judul:** `MTC Event & News`
- **3 Kartu Artikel yang Ditampilkan** (penulis: `mtc_admin`):
  1. **Perkuat Sinergi Global, GM Tayga Group Turki** — cuplikan: *"Jumat, 7 November 2025, suasana di kampus MTC Internasional terasa berbeda. Bukan sekadar rutinitas perkuliahan"*
  2. **Pertanda Apa? User dan Walikota Darwin datang** — cuplikan: *"Australia Memanggil! MTC Internasional Terima Kunjungan Strategis Delegasi Walikota Darwin untuk Verifikasi Kualitas DENPASAR, 9"*
  3. **Final Interview Montenegro di MTC Internasional** — cuplikan: *"Membuka Gerbang Karir Eropa: Momen Krusial Final Interview MTC Internasional bersama Zenz Global Montenegro Suasana"*
  *(Catatan: Artikel terbaru tentang Casa College Cyprus tidak muncul di 3 kartu pilihan Home ini.)*

#### 7. Agenda Kegiatan ("Upcoming Events")
- **Label / Eyebrow:** `Events`
- **Judul:** `Upcoming Events`
- **3 Daftar Agenda** *(tanpa tautan detail)*:
  1. **20 Januari, 2026 — Turkish Program**
     - Lokasi: `MTC Internasional` | Waktu: `08:00 - 10:00 PM`
     - Deskripsi: *"Praktek Speaking bahasa turki lanjut dengan presentasi!"*
  2. **16 Januari, 2026 — Isra Mi'raj Nabi Muhammad SAW**
     - Lokasi: `Jl. Pulau Moyo Gg. Taman Suci, Pedungan, Denpasar Selatan, Kota Denpasar, Bali 80222` | Waktu: `08:00 PM - Selesai`
     - Deskripsi: *"Selamat Isra Miraj! Semoga perjalanan suci ini menginspirasi kita untuk lebih mendekatkan diri kepada Allah SWT."*
  3. **1 Januari, 2026 — Perayaan Tahun Baru 2026**
     - Lokasi: `Jl. Pulau Moyo Gg. Taman Suci, Pedungan, Denpasar Selatan, Kota Denpasar, Bali 80222` | Waktu: `17:00-00:00 Wita`
     - Deskripsi: *"Semarak perayaan untuk memperingati pergantian tahun baru 2026 ! Tahun Baru Semangat Baru!"*

#### 8. Kemitraan ("MTC Internasional Partnership")
- **Judul:** `MTC Internasional Partnership`
- **Isi:** 8 gambar logo mitra/partner *(tanpa teks nama institusi maupun `alt text` deskriptif)*.

#### 9. Galeri Foto ("GALERI PHOTO")
- **Label / Eyebrow:** `Cek Keseruan Kami`
- **Judul:** `GALERI PHOTO`
- **Isi:** 12 foto dokumentasi kegiatan belajar, praktik kelas, dan suasana kampus (tanpa caption teks).

#### 10. Lokasi Kampus ("LOKASI KAMI :")
- **Label / Eyebrow:** `Come & Join Us`
- **Judul:** `LOKASI KAMI :`
- **Isi:** Sematan peta Google Maps dengan titik pencarian `MTC INTERNASIONAL`.

#### 11. Duplikasi Hero Banner (Di Bawah Peta Lokasi)
- **Isi:** Pengulangan identik dari seluruh konten **Section 1 (Hero Banner)**—eyebrow `Kuliah Singkat Cepat Kerja`, judul `MTC Internasional`, paragraf yang sama persis, serta link media sosial `#`—tetapi dengan tautan tombol `Daftar Online` berbeda (`https://forms.gle/J7xnLrJRk5d6ZJRD9`). Bagian ini aktif tampil (bukan elemen tersembunyi).

---

### Halaman 2: About Us (`https://mtcinternasional.com/about-us/`)

Memiliki **5 section utama** (di luar Header & Footer):

#### 1. Banner Judul & Breadcrumb
- **Judul:** `About Us`
- **Breadcrumb:** `Home` → `About Us`

#### 2. Profil Lembaga ("MTC INTERNASIONAL : GERBANG KARIR GLOBAL")
- **Keterangan Tokoh:** `Mr i Putu Miasa ( CEO MTC Internasional` *(ejaan "Miasa", berbeda dengan "Miasta" di Home)*
- **Label / Eyebrow:** `Innovates Knowledge and Skills`
- **Judul:** `MTC INTERNASIONAL : GERBANG KARIR GLOBAL`
- **Deskripsi:**
  > *"Mitra Training Center (MTC) Internasional adalah Lembaga Pelatihan Kerja (LPK) yang berspesialisasi di bidang Perhotelan dan Spa, yang resmi didirikan pada 15 September 2023 dan berlokasi di Jalan Pulau Moyo, Gang Taman Suci, Pedungan, Denpasar Selatan. MTC Internasional didukung oleh para instruktur yang terampil dan ahli di bidangnya masing-masing yang juga memiliki pengalaman kerja baik di dalam maupun luar negeri, sehingga memungkinkan peserta didik kami dibekali secara kompetitif untuk industri internasional."*
- **4 Poin Keunggulan:** `Top Instructors`, `Mitra Industri Luas`, `Penempatan Kerja`, `Mahir Bahasa Asing`
- **CTA:** `DAFTAR ONLINE` *(mengarah ke `#`)*

#### 3. Visi & Misi MTC Internasional
- **Label / Eyebrow:** `Visi & Misi MTC Internasional`
- **Judul 1:** `Visi`
- **Isi Visi:**
  > *"Menjadi Lembaha Pelatihan Kerja (LPK) yang mampu menyelenggarakan Program Belajar Singkat untuk Penempatan Kerja Cepat secara profesional, yang unggul baik dari segi kualitas maupun kuantitas sesuai standar nasional, dengan mengembangkan kompetensi di bidang informasi dan teknologi internasional."* *(terdapat typo "Lembaha" serta penyebutan "informasi dan teknologi internasional")*
- **Judul 2:** `Misi`
- **Isi Misi (3 Poin):**
  1. *"Turut membantu pemerintah menekan tingkat pengangguran dan mengurangi kesenjangan sosial."*
  2. *"Mencetak lulusan yang beriman, berkarakter kebangsaan, dan berwawasan global, serta peka terhadap kemajuan teknologi dan informasi internasional, terutama dalam industri Spa dan Perhotelan."*
  3. *"Menyelenggarakan sistem pendidikan dan pengajaran yang efektif untuk pengembangan sumber daya manusia berintelektual yang memiliki pola pikir kritis dan mampu memberikan kontribusi positif kepada masyarakat, khususnya yang berkaitan dengan kompetensi di bidang informasi dan teknologi internasional."*

#### 4. Daftar Program ("PROGRAM KAMI")
- **Label / Eyebrow:** `Tentukan Pillihanmu`
- **Judul:** `PROGRAM KAMI`
- **5 Program yang Dicantumkan** *(berbeda dengan Home yang hanya 4; tidak memiliki tombol/link detail)*:
  1. **HOUSEKEEPING:** *"Kuasai seni tata graha untuk memastikan kebersihan dan kenyamanan hotel bintang lima."*
  2. **FOOD & BEVERAGE SERVICE:** *"Jadi pelayanan restoran dengan keahlian penyajian makanan&minuman profesional."*
  3. **BARTENDING:** *"Racik minuman berkelas dunia dan jadilah bartender atau mixologist yang dicari industri bar dinamis."*
  4. **COOK / CULINARY:** *"Ubah bahan mentah menjadi mahakarya kuliner dengan standar dapur profesional global."*
  5. **SPA THERAPIST:** *"Berikan relaksasi dan perawatan tubuh terbaik sebagai terapis spa bersertifikasi internasional."*

#### 5. Testimoni Alumni ("Mereka Telah Membuktikannya")
- **Isi:** Identik dengan section Testimoni di Home (pengantar + 5 kutipan alumni: Bisma, Herkualianus Jahung, Dika Sandi, Ratih Juliantini, Ika) dengan tombol CTA `find out more` (`#`).

---

### Halaman 3: Blog (`https://mtcinternasional.com/blog/`)

Memiliki **3 section utama** (di luar Header & Footer):

#### 1. Banner Judul & Breadcrumb
- **Judul:** `Blog` | **Breadcrumb:** `Home` → `Blog`

#### 2. Daftar Artikel (Feed Blog)
Menampilkan 4 artikel aktif. Setiap item berisi metadata (`By mtc_admin`, `(0) comments`, tanggal), judul artikel, paragraf cuplikan singkat (*excerpt*), dan tombol CTA `Explore More`:
1. *MTC INTERNATIONAL BALI × CASA COLLEGE CYPRUS INTERNATIONAL HOSPITALITY EDUCATION & GLOBAL CAREER PATHWAY*
2. *Final Interview Montenegro di MTC Internasional*
3. *Pertanda Apa? User dan Walikota Darwin datang Ke MTC!*
4. *Perkuat Sinergi Global, GM Tayga Group Turki dan P3MI Lakukan Verifikasi Resmi di MTC Internasional*

#### 3. Sidebar Blog
Berisi widget blog standar WordPress (beberapa muncul ganda karena gabungan widget bawaan dan widget tema):
- **Search** (2 kali)
- **Recent Posts / Recent Post** (menampilkan 4 artikel yang sama)
- **Recent Comments** (*"No comments to show."*)
- **Archives** (`May 2026`, `December 2025`)
- **Categories / Category** (`Digital Marketing`, `event`, `Online Course`, `Uncategorized` — kategori `Digital Marketing` dan `Online Course` adalah sisa demo)
- **Populer Tags** (`featured`, `final interview`, `p3mi`, `tayga`, `verifikasi`)

---

### Halaman 4: Gallery (`https://mtcinternasional.com/gallery/`)

Memiliki **2 section utama** (di luar Header & Footer):

#### 1. Banner Judul & Breadcrumb
- **Judul:** `Gallery` | **Breadcrumb:** `Home` → `Gallery`

#### 2. Koleksi Foto Dokumentasi
- **Isi:** 8 foto dokumentasi kegiatan kampus dan pelatihan siswa *(tanpa judul section, tanpa kategori/filter, tanpa teks deskripsi maupun caption)*.

---

### Halaman 5: Contact Us (`https://mtcinternasional.com/contact-us/`)

Memiliki **3 section utama** (di luar Header & Footer):

#### 1. Banner Judul & Breadcrumb
- **Judul:** `Contact Us` | **Breadcrumb:** `Home` → `Contact Us`

#### 2. Pengantar & Formulir Kontak ("Get In Touch")
- **Label / Eyebrow:** `contact us`
- **Judul:** `Get In Touch`
- **Paragraf Ajakan:**
  > *"Mimpi besar kamu untuk bekerja di luar negeri dimulai dari satu langkah kecil. Kami siap mendengarkan aspirasi kamu dan menjawab semua pertanyaan kamu untuk memastikan MTC Internasional adalah pilihan yang tepat. Mari kita rancang masa depan kamu bersama."*
- **Isian Formulir:**
  - `First Name` (teks)
  - `Last Name` (teks)
  - `Phone Number` (teks)
  - `Email Address` (email)
  - `Type your message` (textarea)
  - Tombol kirim: `send message`

#### 3. Peta Lokasi
- **Isi:** Sematan Google Maps yang masih menunjuk ke lokasi placeholder bawaan template: **`London Eye, London, United Kingdom`** (bukan lokasi kampus MTC di Denpasar, Bali).

---

### Halaman 6–9: Empat Halaman Detail Program

Keempat halaman program memakai pola struktur **4 section yang seragam** (di luar Header & Footer):
1. **Banner Judul & Breadcrumb**
2. **Deskripsi Program & Daftar Prospek Karir**
3. **Galeri Foto Kegiatan Program**
4. **Testimoni Alumni & CTA `DAFTAR ONLINE`** (sama persis dengan Testimoni di Home, dengan tombol `DAFTAR ONLINE` mengarah ke Google Forms)

Berikut rincian isi konten unik pada masing-masing halaman program:

#### Halaman 6: Housekeeping (`/housekeeping/`)
- **Banner Judul:** `HOUSEKEEPING`
- **Section Deskripsi & Prospek Karir:**
  - Label: `Innovates Knowledge and Skills` | Judul: `PROGRAM HOUSEKEEPING`
  - Deskripsi: *"Program pelatihan housekeeping di MTC Internasional secara khusus difokuskan pada bidang tata graha. Kami akan membekali Kamu dengan pemahaman mendalam dan keterampilan praktis mengenai cara menjaga kebersihan, kenyamanan, dan estetika ruangan serta area umum sesuai dengan stkamur industri perhotelan dan pariwisata. Dengan mengikuti program ini, Kamu akan dipersiapkan secara optimal untuk siap terjun ke dunia kerja, baik di hotel, resort, villa, maupun berbagai lini pelayanan kamar lainnya."* *(terdapat kesalahan ketik `stkamur` yang berasal dari penggantian kata "anda" → "kamu" pada kata "standar")*
  - **Prospek Karir:**
    - `Room Attendant/Housekeepe` *(kurang huruf "r")*
    - `Public Area Attendant:`
    - `Housekeeping Supervisor/Assistant Manager:`
    - *"Posisi terkait di hotel, resort, villa, apartemen serviced, kapal pesiar, hingga perusahaan cleaning service profesional."*
- **Section Galeri:** Label `Galery`, Judul `PROGRAM HOUSEKEEPING`, berisi 5 foto praktik housekeeping.
- **Section Testimoni & CTA:** 5 testimoni alumni + tombol `DAFTAR ONLINE`.

#### Halaman 7: Program Food and Beverage Service (`/program-food-and-beverage-service/`)
- **Banner Judul:** `PROGRAM FOOD AND BEVERAGE SERVICE:`
- **Section Deskripsi & Prospek Karir:**
  - Label: `Innovates Knowledge and Skills` | Judul: `FNB SERVICE`
  - Deskripsi: *"Program pelatihan Food & Beverage Service di MTC Internasional secara khusus dirancang untuk membentuk kamu menjadi tenaga pelaksana yang tidak hanya berkepribadian menarik dan berpengetahuan luas, tetapi juga terampil dalam memberikan pelayanan prima di bidang makanan dan minuman. Kami akan membekali Kamu dengan pemahaman mendalam dan keterampilan praktis yang dibutuhkan, sehingga Kamu akan siap untuk berkontribusi secara profesional di berbagai lini industri hospitality, mulai dari hotel, restoran, kafe, hingga kapal pesiar."*
  - **Prospek Karir** *(terdapat kesalahan salin-tempel dari Housekeeping)*:
    - `Room Attendant/Housekeepe`
    - `Public Area Attendant:`
    - `Housekeeping Supervisor/Assistant Manager:`
    - `Bartending`
    - *"Posisi terkait di hotel, resort, villa, apartemen serviced, kapal pesiar, hingga perusahaan cleaning service profesional."*
- **Section Galeri:** Label salah tertulis `Prospek Karir`, Judul salah tertulis `PROGRAM HOUSEKEEPING`, berisi 6 foto praktik F&B Service.
- **Section Testimoni & CTA:** 5 testimoni alumni + tombol `DAFTAR ONLINE`.

#### Halaman 8: Program Culinary (`/program-culinary/`)
- **Banner Judul:** `PROGRAM CULINARY`
- **Section Deskripsi & Prospek Karir:**
  - Label: `Innovates Knowledge and Skills` | Judul: `PROGRAM CULINARY`
  - Deskripsi: *"Program ini secara khusus berfokus pada bidang produksi makanan (food production) atau tata boga (culinary). Dengan komposisi teori dan praktik yang diatur secara detail dan terstruktur, serta didukung oleh instruktur yang profesional dan berkualitas, ditambah dengan sarana dan prasarana terbaik, kami bertujuan untuk menghasilkan Anda menjadi tenaga profesional yang sangat kompeten dan siap bersaing di industri pariwisata global."*
  - **Prospek Karir:**
    - `Commis Chef/Cook`
    - `Line Cook`
    - `Pastry Cook/Baker`
    - `Chef de Partie`
    - *"Karir Anda dapat berkembang di hotel, restoran, kafe, katering, kapal pesiar, dan berbagai institusi kuliner lainnya."*
- **Section Galeri:** Label tertulis `Prospek Karir`, Judul `PROGRAM CULINARY`, berisi 6 foto praktik dapur/kuliner.
- **Section Testimoni & CTA:** 5 testimoni alumni + tombol `DAFTAR ONLINE`.

#### Halaman 9: Program Spa Therapyst (`/spa-therapyst/`)
- **Banner Judul:** `PROGRAM SPA THERAPYST`
- **Section Deskripsi & Prospek Karir:**
  - Label: `Innovates Knowledge and Skills` | Judul *(salah salin)*: `PROGRAM HOUSEKEEPING`
  - Deskripsi: *"Program ini didedikasikan bagi Anda yang memiliki minat mendalam dan bakat di bidang terapi dan wellness. Kami akan membentuk dan membekali Anda menjadi seorang Terapis Spa yang kompeten, profesional, dan mampu memberikan pelayanan spa dengan standar mutu tertinggi. Anda akan dibekali pengetahuan teoritis yang relevan dan keterampilan praktik yang mendalam, mempersiapkan Anda untuk meraih kesuksesan dalam karir yang memuaskan ini."*
  - **Prospek Karir:**
    - `Spa Therapist`
    - `Esthetician`
    - `Spa Supervisor/Manager`
    - *"Memiliki peluang karir yang sangat baik di dalam maupun luar negeri, termasuk di kapal pesiar mewah."*
- **Section Galeri:** Label `Galery`, Judul *(salah salin)* `PROGRAM HOUSEKEEPING`, berisi 3 foto praktik spa.
- **Section Testimoni & CTA:** 5 testimoni alumni + tombol `DAFTAR ONLINE`.

---

### Halaman 10–13: Empat Halaman Detail Artikel Blog

Seluruh halaman artikel blog memiliki **6 section seragam** (di luar Header & Footer):
1. **Banner Judul & Breadcrumb** (`Home` → Judul Artikel)
2. **Header Meta & Isi Artikel Utama** (penulis `By mtc_admin`, jumlah komentar, tanggal, dan badan tulisan)
3. **Baris Tag & Tombol Berbagi** (`tag:`, `Share:` Facebook, Twitter, Linkedin, Pinterest)
4. **Kotak Penulis** (`mtc_admin`)
5. **Formulir Komentar** (`Leave a comment`, kolom nama/email/website/komentar)
6. **Sidebar Blog** (Search, Recent Posts, Recent Comments, Archives, Categories, Populer Tags)

Berikut ringkasan isi konten dari masing-masing artikel:

#### Halaman 10: Artikel 1 — MTC International Bali × Casa College Cyprus
- **Topik:** Kerja sama jalur pendidikan hospitality internasional (*European hospitality education system & global career pathway*) antara MTC International Bali dan Casa College (Nicosia, Cyprus, berdiri 1997).
- **Sub-bagian di dalam Artikel:**
  1. **Pengantar Program:** Penekanan pada *hands-on learning*, *practical internship*, *international hospitality*, dan *real career preparation*.
  2. **About Casa College Cyprus:** Profil kampus swasta di Nicosia dengan sistem ECTS (*European Credit Transfer System*) dan program unggulan (`BSc Hotel Administration`, `Cruise Ship Hospitality Operations`, `MSc Hospitality & Tourism`).
  3. **International Hospitality Education System (3 Tahap):**
     - *Training in Bali (MTC International Bali):* F&B Service, Housekeeping Operations, Hospitality English, Barista & Beverage, Cruise Hospitality Preparation, International Hospitality Culture, Personality Development.
     - *European Pathway Education (Casa College Cyprus):* `BSc Hotel Administration` (4 tahun, 240 ECTS) dan `Cruise Ship Hospitality Operations` (certificate 1 tahun, 60 ECTS).
     - *International Industry Experience:* Magang & proyek industri di hotel, resort, fine dining, dan kapal pesiar.
  4. **Cruise Hospitality Programme:** Materi layanan onboard, *safety & compliance*, serta paparan perusahaan cruise (*Royal Caribbean International, Carnival Cruise Line, Norwegian Cruise Line*).
  5. **Erasmus & International Mobility:** Akses program *Erasmus+* untuk pertukaran pelajar & magang Eropa.
  6. **Why Choose This Programme? & Programme Benefits:** 5 alasan utama + 7 manfaat kompetensi.
  7. **Career Opportunities & Admission Requirements:** Prospek industri + syarat pendaftaran (ijazah SMA/SMK, paspor, *basic English*, *motivation letter*, *interview assessment*, serta IELTS/TOEFL untuk program tertentu).
  8. **Important Notice (Disclaimer):** Penegasan bahwa MTC adalah lembaga *vocational training & pathway preparation*, sedangkan gelar akademik diselenggarakan oleh institusi mitra sesuai regulasi negara tujuan.
  9. **Contact Us & Tagline Penutup:** `MTC INTERNATIONAL BALI — Hospitality • Training • International Pathway` dan tagline `“Building Global Hospitality Talent”`.
  *(Catatan: Di dalam teks artikel masih tertinggal penanda sumber sitasi mentah seperti `(Casa College)` dan `(Steprole)`.)*

#### Halaman 11: Artikel 2 — Final Interview Montenegro di MTC Internasional
- **Topik:** Dokumentasi dan narasi kegiatan *Final Interview* penempatan kerja ke Montenegro bersama mitra rekrutmen eksklusif **PT Dwi Citra Putra Mandiri Cabang Denpasar** dan perwakilan **Zenz Global Montenegro**.
- **Isi Utama:**
  - Menggambarkan suasana ruang seleksi yang penuh ketegangan dan harapan menuju "liga utama industri perhotelan dunia".
  - Menekankan keamanan dan legalitas jalur melalui mitra eksklusif resmi tanpa perantara berbelit.
  - Mengangkat standar hotel bintang 5 pariwisata mewah Montenegro sebagai validasi **"Standar Quality Mutu"** MTC.
  - Ditutup dengan pesan penyemangat langsung kepada peserta (*"Pesan untuk Para Pejuang Mimpi"*, *"Eropa bukan lagi sekadar angan-angan, Montenegro sudah di depan mata. Semangat berjuang, para calon profesional global! 🔥"*).

#### Halaman 12: Artikel 3 — Pertanda Apa? User dan Walikota Darwin datang Ke MTC!
- **Topik:** Liputan kunjungan kerja (*site visit*) User dan Delegasi Walikota Darwin, Australia ke kampus MTC Internasional di Denpasar pada 9 Desember 2025.
- **Isi Utama:**
  - Membingkai kunjungan bukan sebagai seremoni formalitas, melainkan **Verifikasi Nyata** terhadap ruang kelas, fasilitas praktik, kedisiplinan siswa, dan kurikulum.
  - Menegaskan reputasi MTC sebagai **"Standar Quality Mutu"** untuk pasar kerja Australia yang ketat.
  - Menggunakan metafora **"GAME CHANGER"**, **"Karpet Merah Menuju Australia"**, dan **"membuka jalan tol"** bagi peluang rekrutmen lulusan MTC.
  - Ditutup dengan ajakan persuasif (*"Kami mendatangkan dunia ke dalam kampus agar kamu bisa melangkah keluar menaklukkan dunia."*).

#### Halaman 13: Artikel 4 — Perkuat Sinergi Global, GM Tayga Group Turki dan P3MI Lakukan Verifikasi Resmi di MTC Internasional
- **Topik:** Kunjungan dan verifikasi resmi General Manager **Tayga Group** (grup perhotelan dari Turki) bersama perwakilan **P3MI** (*Perusahaan Penempatan Pekerja Migran Indonesia*) di kampus MTC pada 7 November 2025.
- **Isi Utama:**
  - Langsung menjawab kecemasan calon pekerja migran (*"Apakah perusahaannya asli?", "Apakah prosesnya legal?", "Bagaimana kalau nanti di sana terlantar?"*).
  - Memperkenalkan konsep **"Segitiga Pengaman"**:
    1. *MTC Internasional (Pencetak Kualitas)* — kurikulum sesuai standar global.
    2. *Tayga Group Turki (Pengguna)* — hotel bintang 5 bonafide, fasilitas & gaji layak.
    3. *P3MI (Payung Hukum)* — dokumen, visa, dan kontrak 100% legal dilindungi negara.
  - Menegaskan status MTC sebagai **"Standar Quality Mutu"** di bidang *hospitality* dan *spa therapist*.
  - Penutup *hard-sell* yang tegas: *"Bersama MTC Internasional, kamu tidak sedang berjudi dengan nasib... Ingin karir global yang terjamin aman dan sukses? MTC Internasional adalah satu-satunya jawaban."*

---

## 4. TASTE Website `mtcinternasional.com` (Khusus Ruang Lingkup Isi Konten)

Jika dibedah murni dari **isi tulisan, diksi, narasi, struktur pesan, dan cara berkomunikasi**—tanpa menyentuh aspek visual atau layout—berikut adalah profil *taste* dari website `mtcinternasional.com`:

### A. Identitas Rasa Utama ("Content DNA")
> **“Ambisius, Cepat Hasil, Berorientasi Luar Negeri, dan Anti-Ragu — namun Masih Terasa seperti Draf Cepat yang Belum Disunting Tuntas.”**

Website ini memiliki rasa dasar seperti **brosur lembaga vokasi modern yang digabung dengan suara mentor motivasi karir**. Ia tidak mencoba tampil sebagai kampus akademik yang serius, panjang lebar, atau ilmiah. Sebaliknya, seluruh narasinya berpusat pada satu hasrat praktis audiens Indonesia: **bagaimana anak muda bisa belajar singkat, punya skill nyata, dan segera bekerja di luar negeri melalui jalur yang aman dan resmi.**

### B. Pilar Pesan & Janji Emosional (Messaging Flavor)
Ada **4 rasa pesan** yang terus-menerus diulang lintas halaman:
1. **Kecepatan & Praktis (*Fast-Track Vocational*):**
   Mantra *"Kuliah Singkat, Cepat Kerja"* adalah jangkar utama. Kontennya berkali-kali memposisikan MTC berlawanan dengan pendidikan yang *"cuma teori doang"* atau *"cuma ngasih sertifikat"*. Yang dijual adalah **skill siap pakai dalam hitungan bulan** (diperkuat testimoni *"only 3 months i can go to Turkey"*).
2. **Prestise Global (*Global Aspiration*):**
   Kata-kata seperti *"Gerbang Karir Global"*, *"hotel bintang lima"*, *"kapal pesiar mewah"*, *"liga utama industri perhotelan dunia"*, *"panggung global"*, *"menaklukkan dunia"*, dan *"Karpet Merah Menuju Australia"* memberi cita rasa **eskalasi status sosial dan mimpi besar**.
3. **Rasa Aman & Validasi Resmi (*Trust & Anti-Scam Reassurance*):**
   Khusus pada konten blog, rasa kontennya sangat peka terhadap trauma atau kecemasan masyarakat Indonesia soal penipuan kerja luar negeri. Oleh karena itu, diksi yang dominan adalah *"verifikasi total"*, *"payung hukum"*, *"100% legal"*, *"segitiga pengaman"*, *"tidak sedang berjudi dengan nasib"*, *"bermartabat"*, serta penyebutan entitas konkret (*P3MI, Tayga Group Turki, Zenz Global Montenegro, PT Dwi Citra Putra Mandiri, Delegasi Walikota Darwin, Casa College Cyprus*).
4. **Pembentukan Karakter (*Mindset & Mentalitas*):**
   Di samping keterampilan teknis, konten menyelipkan rasa disiplin dan mentalitas (*"mentalitas juara"*, *"pejuang mimpi"*, *"attitude terbaik"*, *"beriman, berkarakter kebangsaan, dan berwawasan global"*).

### C. Karakter Suara & Gaya Bahasa (Tone of Voice)
Secara keseluruhan, suara website ini **belum tunggal**—ia terbagi ke dalam **3 rasa bahasa yang berjalan berdampingan**:
1. **Rasa Mentor Muda yang Akrab & Berapi-api (Paling Kuat & Paling Khas MTC):**
   Terlihat pada Hero, Contact Us, sebagian halaman Program, dan 3 artikel berita (Turki, Montenegro, Darwin). Mengandalkan sapaan **"kamu"**, kalimat pendek yang menghentak, gaya bercerita sinematik (*"Suasana di ruang seleksi terasa berbeda hari ini..."*), pertanyaan pancingan (*"Pertanda Apa?"*, *"Siap Ambil Peluangmu?"*), serta penekanan emosional dan emoji (`🔥`).
2. **Rasa Brosur Formal & Katalog Korporat:**
   Muncul di halaman *Program Culinary*, *Program Spa Therapyst*, serta bagian *Visi & Misi* di *About Us*. Sapaan berubah menjadi **"Anda"** yang berjarak, struktur kalimat lebih panjang, kaku, dan birokratis (*"menekan tingkat pengangguran"*, *"mengurangi kesenjangan sosial"*, *"sumber daya manusia berintelektual"*).
3. **Rasa Proposal Akademik Bilingual (Khusus Artikel Casa College):**
   Artikel terbaru tentang Casa College Cyprus memiliki rasa yang jauh berbeda dari 3 artikel sebelumnya: lebih informatif, sangat terstruktur dalam poin-poin, penuh istilah akademik Inggris (*ECTS, hands-on learning, multicultural exposure, academic pathway*), dan dilengkapi *Important Notice* bernada legal-formal.

Selain itu, **campur kode Indonesia–Inggris (*code-switching*)** sangat terasa di seluruh website: hampir semua label pengantar (*eyebrow*), judul kategori, tombol, dan sebagian testimoni menggunakan bahasa Inggris (*"Innovates Knowledge and Skills"*, *"Top Instructors"*, *"Come & Join Us"*, *"Our Blog"*, *"Read More"*, *"find out more"*), sementara isi penjelasannya berbahasa Indonesia. Ini memberi kesan ingin tampil **"internasional"**, meskipun kadang terasa kurang menyatu karena tidak konsisten.

### D. Citra Target Pembaca yang Terbaca dari Konten
Dari diksi dan sudut pandang tulisannya, konten website ini berbicara langsung kepada **dua audiens sekaligus**:
- **Audiens Primer:** Lulusan SMA/SMK atau anak muda Indonesia (usia ~18–25 tahun) yang ingin cepat mandiri secara finansial, tertarik dunia perhotelan/kapal pesiar/spa, dan tergerak oleh mimpi bekerja ke luar negeri tanpa kuliah bertahun-tahun.
- **Audiens Sekunder (Pengambil Keputusan / Pemberi Restu):** Orang tua atau wali calon siswa yang membutuhkan bukti bahwa lembaga ini legal, diawasi P3MI, dikunjungi langsung oleh *user* asing, dan punya jalur resmi.

### E. Catatan Kritis pada "Rasa" Konten (Faktor yang Menurunkan Kredibilitas Baca)
Dari kacamata riset konten, *taste* aspirasional dan kredibel yang sudah susah payah dibangun oleh bukti kemitraan internasional (Turki, Montenegro, Darwin, Cyprus) **tergerus cukup tajam oleh kesan "kurang teliti / belum selesai dikurasi"** di tingkat isi:
1. **Jejak Suntingan Tergesa-gesa & Kesalahan Salin-Tempel:**
   - Pembaca yang membuka *Program F&B Service* justru membaca prospek karir *Housekeeping* dan judul `PROGRAM HOUSEKEEPING`.
   - Pembaca yang membuka *Program Spa Therapyst* disambut judul utama `PROGRAM HOUSEKEEPING` dua kali.
   - Ditemukan jejak *find-and-replace* otomatis (`anda` → `kamu`) yang merusak kata *"standar"* menjadi **`stkamur`** di halaman Housekeeping.
   - Inkonsistensi penulisan nama CEO (`Mr i Putu Miasta` vs `Mr i Putu Miasa`), jumlah program (4 di Home vs 5 di About Us), dan beberapa typo (`Pillihanmu`, `Lembaha`, `Housekeepe`, `Therapyst`, `Galery`).
2. **Sisa Teks Template yang Masih "Bocor" ke Pembaca:**
   - Teks *"Awesome hexagon themed stream pack, You can change hexagon"* di footer, hak cipta `© 2023`, peta *London Eye* di halaman Contact Us, serta puluhan halaman demo (*Thomas Willim*, *Lorem ipsum*, paket `$85/months`, kursus Web Development & Excel) yang masih aktif di sitemap merusak rasa keaslian konten.
   - Visi & Misi di *About Us* menyebut *"kompetensi di bidang informasi dan teknologi internasional"* sebanyak 3 kali—terasa tidak selaras dengan identitas inti MTC sebagai sekolah vokasi perhotelan & spa.
3. **Konten Bersifat "Tinggi di Janji, Tipis di Detail Keputusan":**
   - Website sangat kuat membangun *hype* dan mimpi (*"Gerbang Karir Global"*, *"Standar Quality Mutu"*), tetapi sangat minim informasi operasional yang dibutuhkan calon pendaftar untuk mengambil keputusan nyata: **berapa lama durasi tiap program, apa saja materi/silabusnya, berapa biaya & skema pembayarannya, siapa saja profil instruktur aslinya, kapan jadwal gelombang masuk terdekat, serta halaman FAQ**.
   - Bahkan angka statistik pada section *"Biarkan Data yang Berbicara"* (`120 Alumni` dan `120 Terserap Industri Luar Negeri`) terasa kurang terjelaskan konteks periodenya dan terkesan terlalu identik (100% serapan tanpa penjelasan tahun/angkatan).
   - Alur ajakan bertindak (*CTA*) tidak seragam arahnya: tombol *"Daftar Online"* di satu halaman mengarah ke 3 tujuan berbeda (termasuk portal yang `404` dan 2 Google Forms berbeda), sementara link media sosial dan seluruh link footer masih kosong (`#`).

### F. Kesimpulan Profil *Taste* Konten
Secara keseluruhan, **taste konten `mtcinternasional.com` adalah perpaduan antara semangat vokasi yang tinggi, bukti koneksi global yang nyata, dan gaya komunikasi mentor yang persuasif—namun terbungkus dalam eksekusi copywriting yang masih mentah, terfragmentasi antar halaman, dan belum dibersihkan dari sisa template.**

Potensi narasi intinya sebenarnya **sangat kuat** (terutama kekuatan *proof* kunjungan internasional, sinergi P3MI, testimoni penempatan cepat ke Turki, dan jalur pendidikan Eropa ke Casa College), tetapi butuh penyatuan suara (*single voice*), penertiban fakta/konsistensi antar halaman, serta penambahan informasi praktis program agar *taste*-nya naik kelas dari **"promosi vokasi agresif yang terburu-buru"** menjadi **"institusi pelatihan global yang meyakinkan, rapi, dan terpercaya"**.
