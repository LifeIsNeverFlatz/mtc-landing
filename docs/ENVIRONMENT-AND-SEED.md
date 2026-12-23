# Environment, storage, dan seed EmDash

## Memilih environment

Salin `.env.example` ke file yang diperlukan. Isi setiap file secara lengkap dan simpan di luar Git. Gunakan URL situs dan kunci enkripsi yang stabil untuk tiap instalasi. Saat memindahkan konfigurasi lama, pertahankan kunci instalasi tersebut.

| APP_ENV | File | STORAGE_DRIVER | Lokasi media |
| --- | --- | --- | --- |
| development (default) | `.env.development` | `local` | `./uploads/assets/YYYY/MM/DD/` (fallback baca flat lama di `./uploads/`) |
| staging | `.env.staging` | `s3` | Bucket SILO staging (`assets/YYYY/MM/DD/`) |
| production | `.env.production` | `s3` | Bucket SILO production (`assets/YYYY/MM/DD/`) |

Simpan pilihan di `.env` pada root proyek. Contoh untuk server staging.

```dotenv
APP_ENV=staging
```

[Loader](../scripts/load-env.mjs) memilih `APP_ENV` dari shell atau CI terlebih dahulu, lalu `.env`, lalu default `development`. Simpan driver, URL, kunci enkripsi, dan kredensial di file yang dipilih, misalnya `.env.staging`. Variabel shell tetap diprioritaskan. Untuk kompatibilitas, development membaca seluruh `.env` jika `.env.development` tidak ada.

Tanpa driver, development memakai local. Staging dan production memerlukan driver eksplisit melalui file atau shell. Kredensial S3 saja tidak mengaktifkan S3.

```bash
# Development
bun dev

# Staging atau production sesuai .env
bun run build
bun run start
```

Gunakan environment yang sama saat build dan start. Astro memilih adapter saat build. **APP_ENV tidak mengganti lokasi database, uploads, atau dist.** Jalankan setiap instalasi di direktori atau volume terpisah agar data dan hasil build tidak bercampur.

## SILO dan Docker

Isi `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_BUCKET_NAME`, dan `S3_REGION` sesuai konfigurasi SILO. Gunakan bucket dan akses terpisah. Jika ada, `S3_BUCKET` didahulukan dari `S3_BUCKET_NAME`. Adapter EmDash 1.7.1 memakai path style secara langsung. Media dengan key ULID disimpan di `assets/YYYY/MM/DD/<key>` berdasarkan tanggal WITA. Database menyimpan key asli.

Untuk [deploy melalui webhook](../README.md#deploy-with-podman-and-deployd), `podman.sh` mengekspor `APP_ENV` sesuai instance dan menggunakan `COMPOSE_ENV_FILE` untuk build dan runtime. File aplikasi berada di `/etc/mtc-deployd/mtc-emdash-<environment>.app.env`. Jangan simpan secret webhook di file ini. Deploy tidak menjalankan seed.

Untuk Compose manual, `COMPOSE_ENV_FILE` lebih diprioritaskan daripada `MTC_RUNTIME_ENV_FILE`. Compose membaca argumen build dari shell atau `--env-file`. `MTC_RUNTIME_ENV_FILE` menentukan file untuk proses di dalam container. Berikan file yang sama ke keduanya. Hanya driver yang diteruskan sebagai argumen build storage.

```bash
APP_ENV=staging MTC_RUNTIME_ENV_FILE=.env.staging MTC_PORT=4322 \
  docker compose --env-file .env.staging -p mtc-staging up -d --build
APP_ENV=production MTC_RUNTIME_ENV_FILE=.env.production MTC_PORT=4321 \
  docker compose --env-file .env.production -p mtc-production up -d --build
```

Nama project Compose yang berbeda memisahkan volume `cms-data`. Pertahankan nama project lama untuk instalasi yang sudah ada. Database container berada di `/var/lib/emdash/data.db`. Menjalankan seed di checkout host tidak mengubah volume tersebut.

## Initial seed

[Seed JSON](../seed/seed.json) berisi schema, konfigurasi, contoh konten, dan referensi media. Setelah setup, editor mengelola konten melalui CMS. Jalankan perintah berikut di root checkout yang memiliki database target.

```bash
bun run db:seed --validate
bun run db:seed
```

[Script seed](../scripts/seed.mjs) memakai API EmDash dan memilih satu tujuan untuk setiap impor. Gunakan perintah yang sama di semua environment.

| STORAGE_DRIVER | Tujuan file baru |
| --- | --- |
| `local` | File dari `seed/media/` ditulis ke `./uploads/assets/YYYY/MM/DD/<key>` (WITA, selaras dengan S3). |
| `s3` | File dari `seed/media/` diunggah langsung ke SILO melalui adapter yang sama dengan aplikasi. Tidak ada salinan perantara di `./uploads/`. |

- `--validate` memeriksa JSON dan path file media lokal tanpa membuka database atau menghubungi S3. Ini tidak menguji kredensial.
- `db:seed` memakai default EmDash `skip`. Collection dan entri yang ada dilewati, termasuk perubahan field pada collection lama. Data baru masih dapat ditambahkan. Jangan menjalankannya otomatis pada setiap deploy.
- `--no-content` menyiapkan schema dan konfigurasi tanpa entri contoh atau gambar. Gunakan ini jika belum ingin mengimpor konten.
- `--skip-media` melewati impor gambar tetapi tetap mencoba membuat entri contoh. Pada database kosong, ini gagal karena `programs.featured_image` wajib diisi. Jalankan seed biasa untuk mengimpor konten lengkap.

### Memperbarui konten dan gambar seed yang sudah ada

Jika log menampilkan `Media: s3` tetapi hasilnya seperti berikut, script sudah memilih S3. Semua entri dilewati karena mode default `skip`, sehingga script belum mencoba mengunggah gambar atau menguji akses ke bucket.

```text
[seed] Content { created: 0, skipped: 36, updated: 0 } Media { created: 0, skipped: 0 }
```

Gunakan `--on-conflict=update` saat ingin menerapkan ulang isi `seed/seed.json`, misalnya untuk mengganti gambar contoh lama dengan WebP di database development.

**Perintah ini dapat menimpa perubahan editor pada entri yang cocok dengan seed.** Pastikan database dan bucket tujuan sudah benar, buat cadangan database, dan selesaikan migrasi schema sebelum menjalankannya dari root proyek.

```bash
node scripts/seed.mjs --on-conflict=update
```

Contoh hasil ketika semua entri sudah ada dan 25 gambar WebP masih baru bagi database ini

```text
[seed] Content { created: 0, skipped: 0, updated: 36 } Media { created: 25, skipped: 7 }
```

Tujuh referensi memakai ulang gambar yang sama. Jika memakai S3, periksa objek baru di `assets/YYYY/MM/DD/` pada bucket tujuan sesuai tanggal upload (WITA).

**Mode `update` tidak memindahkan file dari `uploads/` ke S3.** EmDash dapat memakai ulang catatan media jika hash file sudah ada di database. Dalam kondisi ini, `Media.created` bisa tetap nol meski bucket kosong. Untuk memindahkan media lama, ikuti petunjuk di [Jika upload gagal](#jika-upload-gagal).

### Menjalankan seed di volume Docker

Untuk instalasi staging baru, build image terbaru dengan konfigurasi staging, lalu jalankan perintah ini dari checkout sebelum menyalakan aplikasi. Gunakan nama project dan file environment yang sama dengan deployment.

```bash
APP_ENV=staging MTC_RUNTIME_ENV_FILE=.env.staging docker compose --env-file .env.staging -p mtc-staging run --rm --no-deps web node /app/scripts/seed.mjs
```

Untuk instance webhook staging yang sudah berjalan dengan volume baru, jalankan sekali sebagai user deploy sebelum membuka akses publik.

```bash
podman exec "$(podman ps -q --filter label=com.docker.compose.project=mtc-emdash-staging --filter label=com.docker.compose.service=web)" node /app/scripts/seed.mjs
```

### Jika upload gagal

Jika storage menolak upload, perintah keluar dengan status gagal. Perubahan data seed dibatalkan dalam transaksi SQLite. Migrasi inti EmDash yang sudah selesai tetap berlaku. Script mencoba menghapus hanya file baru yang berhasil diunggah selama percobaan itu. Jika izin hapus tidak tersedia, periksa key pada peringatan cleanup. Perbaiki gangguan jaringan atau izin bucket, lalu ulangi `bun run db:seed`.

**Mengganti driver tidak memindahkan media lama.** EmDash bisa memakai ulang catatan media berdasarkan hash tanpa mengunggah ulang file. Untuk menguji S3, gunakan database kosong terpisah dan bucket uji. Untuk instalasi lama, migrasikan media dengan mempertahankan key database dan pemetaan path bertanggal sebelum mengganti driver. Jika `/_image` melaporkan `EAI_AGAIN` atau `ECONNRESET`, periksa DNS dan koneksi ke endpoint dari mesin aplikasi. Seed ulang tidak memperbaiki koneksi.

Uji lokal dan simulasi S3 dapat dijalankan dengan `node --test scripts/seed.test.mjs`. Pengujian memakai direktori sementara dan endpoint loopback.

## Gambar bawaan dan penghentian WordPress

[Seed](../seed/seed.json) memakai 25 file WebP unik di [seed/media](../seed/media/) untuk 32 referensi CMS. Galeri memakai ulang foto program. Hero dan bagian pathway memakai ulang foto artikel. Pada database kosong, laporan `25 created, 7 skipped` sesuai dengan pemakaian ulang tersebut.

Simpan gambar baru di subfolder fitur dan gunakan path relatif terhadap `seed/seed.json`. Contoh untuk foto CEO:

```json
{
  "$media": {
    "file": "media/home/ceo-i-putu-miasta.webp",
    "filename": "ceo-i-putu-miasta.webp",
    "alt": "I Putu Miasta"
  }
}
```

Sertakan gambar sumber di Git bersama perubahan JSON. EmDash menyertakannya di build server, jadi lakukan build ulang setelah mengganti aset. [Logo situs](../public/images/branding/mtc-internasional.png) disajikan langsung dari `public`. Header dan footer memakai logo ini jika pengaturan kosong atau masih menunjuk logo lama WordPress. Logo lain yang dipilih admin tetap dipakai.

### Mengganti gambar

- **Website yang sudah berjalan** — Buka entri terkait di EmDash Admin, pilih atau unggah gambar pengganti, perbarui teks alternatif, lalu simpan dan publikasikan. Tidak perlu menjalankan seed. Jika gambar dipakai di beberapa entri, perbarui setiap entri yang ingin diubah.
- **Gambar bawaan instalasi baru** — Ganti file WebP di `seed/media/`. Jika namanya berubah, sesuaikan `file` dan `filename` pada setiap referensi terkait di `seed.json`. Periksa pemakaian bersama sebelum menimpa file. Jalankan `bun run db:seed --validate` untuk memeriksa JSON dan uji impor lengkap di database kosong terpisah.

Konversi file seed ke WebP tidak mengubah media yang sudah diimpor ke database, `uploads/`, atau SILO. Menjalankan ulang seed biasa juga melewati entri yang sudah ada.

### Sebelum mematikan WordPress

1. Backup database dan seluruh folder uploads WordPress jika masih diperlukan. Aset proyek ini hanya mencakup gambar yang dirujuk seed dan logo situs.
2. Periksa masing-masing instalasi staging dan production. Seed default melewati entri lama. Entri yang pernah dibuat dengan `--skip-media` bisa tetap memakai URL WordPress. Ganti referensi tersebut melalui EmDash Admin dengan file yang sesuai dari `seed/media/`. Hindari update massal jika konten sudah diedit.
3. Pastikan media tersedia di storage tujuan. Blokir path `*/wp-content/uploads/*` di browser, muat ulang tanpa cache, lalu cek beranda, program, galeri, artikel, dan acara. Periksa juga konten tambahan yang dibuat editor dan halaman dalam kedua bahasa.

## Database lama

Jika `posts.excerpt` masih wajib, seed biasa tetap bisa berjalan dengan melewati collection lama. Untuk menyamakan field dengan seed baru yang opsional, hentikan aplikasi, backup database beserta media, lalu jalankan migrasi sekali di direktori yang memuat `data.db`.

```bash
node -p 'process.versions.sqlite'
bun run db:migrate:excerpt
```

Untuk volume Compose, gunakan image terbaru dengan project dan file yang sama seperti deployment. Hentikan service web sebelum migrasi dan nyalakan kembali setelah berhasil.

```bash
export APP_ENV=staging MTC_RUNTIME_ENV_FILE=.env.staging
docker compose --env-file .env.staging -p mtc-staging stop web
docker compose --env-file .env.staging -p mtc-staging run --rm --no-deps web node /app/scripts/migrate-excerpt.mjs
docker compose --env-file .env.staging -p mtc-staging start web
```

[Migrasi](../scripts/migrate-excerpt.mjs) menargetkan schema EmDash 1.7 dan membutuhkan SQLite 3.53+ bawaan Node untuk melepas `NOT NULL`. Script memperbarui constraint dan metadata dalam satu transaksi tanpa menulis ulang isi artikel. Jika gagal, transaksi dibatalkan. Migrasi bisa dijalankan ulang. Verifikasi artikel lama dan simpan draft tanpa ringkasan setelah restart.
