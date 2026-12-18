# Deploy MTC EmDash dari VPS kosong sampai GitHub Webhook

Panduan ini memakai Ubuntu Server 24.04 LTS, systemd, Podman rootless dan Cloudflare Tunnel. Kerjakan staging lebih dulu. Contoh memakai domain `example.com`. Ganti semua hostname dengan domain yang dikelola di Cloudflare.

**Sebelum mulai**, pastikan branch target di GitHub sudah memuat direktori [deploy](../deploy/), [Dockerfile](../Dockerfile) dan [docker-compose.yaml](../docker-compose.yaml). Siapkan akses SSH dengan sudo ke VPS, akses admin repository GitHub, akses Cloudflare dan bucket SILO per environment. Tidak perlu clone repo webhook-deploy terpisah.

| Pengaturan | Staging | Production |
| --- | --- | --- |
| Branch | `staging` | `main` |
| Checkout | `/srv/mtc-emdash-staging` | `/srv/mtc-emdash-production` |
| Project Compose | `mtc-emdash-staging` | `mtc-emdash-production` |
| Situs | `staging.example.com` → `127.0.0.1:4322` | `www.example.com` → `127.0.0.1:4321` |
| Receiver | `hooks-staging.example.com` | `hooks-prod.example.com` |
| Unit | `mtc-deployd@mtc-emdash-staging` | `mtc-deployd@mtc-emdash-production` |
| Template | [staging](../deploy/staging.env.example) | [production](../deploy/production.env.example) |

Template staging memakai `127.0.0.1:9081`. Pastikan port tersebut tersedia. Jika `DEPLOY_LISTEN` tidak diisi, installer mencari port kosong mulai 9080. Selalu gunakan nilai aktual `DEPLOY_LISTEN`. Situs dan receiver punya port berbeda. Semua port ini cukup di loopback.

## 1. Siapkan VPS

Jalankan sebagai **admin VPS**. Gunakan akun Linux `deploy` yang sama untuk kedua environment karena installer memakai satu template systemd. Lewati pembuatan akun bila sudah tersedia.

```bash
sudo apt update
sudo apt install -y git openssh-client curl ca-certificates golang-go podman catatonit \
  uidmap slirp4netns fuse-overlayfs python3-venv iproute2 util-linux nano
id deploy || sudo adduser --disabled-password --gecos '' deploy
sudo loginctl enable-linger deploy
sudo loginctl show-user deploy -p Linger
grep '^deploy:' /etc/subuid /etc/subgid
go version
podman --version
```

Pastikan Go minimal 1.22, `Linger=yes` dan akun punya rentang UID serta GID di kedua file. Jika kosong, alokasikan rentang yang belum dipakai sebelum melanjutkan. Linger menjaga sesi user setelah logout. Host tidak perlu Bun atau Node.js karena Dockerfile menyediakannya.

Pasang provider Compose di lokasi yang dicari [skrip Podman](../deploy/scripts/podman.sh). Versi minimum 1.5. Contoh ini memakai 1.6.0.

```bash
sudo python3 -m venv /opt/podman-compose/venv
sudo /opt/podman-compose/venv/bin/pip install 'podman-compose==1.6.0'
/opt/podman-compose/venv/bin/podman-compose --version
sudo install -d -m 0750 -o deploy -g deploy /srv/mtc-emdash-staging
```

## 2. Beri VPS akses baca ke GitHub

Masuk sebagai **deploy**. Jalankan semua perintah Git dan Podman dengan akun ini. Podman milik root memiliki daftar container dan volume sendiri.

```bash
sudo -iu deploy
export XDG_RUNTIME_DIR="/run/user/$(id -u)"
podman info --format '{{.Host.Security.Rootless}}'
install -d -m 700 ~/.ssh
ssh-keygen -t ed25519 -C 'mtc-emdash-vps' -N '' -f ~/.ssh/id_ed25519
cat ~/.ssh/id_ed25519.pub
```

Harapkan `true` dari Podman. Pada akun lama, jangan timpa key yang ada. Gunakan key yang sudah didaftarkan untuk repo ini atau siapkan identitas SSH terpisah. Key tanpa passphrase pada akun khusus ini memungkinkan fetch tanpa prompt.

Di GitHub buka **LifeIsNeverFlatz/mtc-landing → Settings → Deploy keys → Add deploy key**. Tempel hanya isi file `.pub`. Biarkan **Allow write access** tidak dicentang. Lihat [panduan deploy key GitHub](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys).

```bash
ssh -T git@github.com
```

Saat pertama terhubung, cocokkan sidik jari dengan [daftar resmi GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/githubs-ssh-key-fingerprints) sebelum menyetujui. GitHub dapat mengembalikan exit code 1 setelah autentikasi berhasil karena tidak menyediakan shell. Pastikan akses Git noninteraktif bekerja.

```bash
GIT_SSH_COMMAND='ssh -o BatchMode=yes' git ls-remote --exit-code \
  git@github.com:LifeIsNeverFlatz/mtc-landing.git refs/heads/staging
git clone --branch staging git@github.com:LifeIsNeverFlatz/mtc-landing.git /srv/mtc-emdash-staging
cd /srv/mtc-emdash-staging
git status --short --branch
test -x deploy/scripts/install.sh && echo 'Installer tersedia'
exit
```

Pastikan branch aktif `staging`, checkout bersih dan installer tersedia. Jika installer belum ada, masukkan perubahan deploy ke branch target dahulu. Jangan menyalin file tambahan ke checkout VPS karena receiver menolak perubahan lokal.

## 3. Pasang receiver tanpa menyalakan webhook

Kembali sebagai **admin VPS**. Installer membangun Go dan memasang file sistem dengan sudo. Periksa kode dari branch tepercaya sebelum menjalankannya. Isi `DEPLOY_WEBHOOK_SECRET` minimal 32 byte di salinan privat saat membuka editor. Lewati perintah salin jika file privat sudah ada.

```bash
install -m 600 /srv/mtc-emdash-staging/deploy/staging.env.example "$HOME/mtc-staging.env"
nano "$HOME/mtc-staging.env"
sudo /srv/mtc-emdash-staging/deploy/scripts/install.sh --user deploy --env staging --no-start --env-file "$HOME/mtc-staging.env"
```

Untuk mengaktifkan **notifikasi Discord**, isi `DISCORD_WEBHOOK_URL` di salinan privat sebelum instalasi staging atau production. URL kosong menonaktifkan pengiriman. Simpan URL di konfigurasi receiver saja. Untuk instance yang sudah berjalan, edit file receiver di `/etc/mtc-deployd/` lalu restart unit terkait, misalnya `sudo systemctl restart mtc-deployd@mtc-emdash-staging` saat tidak ada deploy aktif.

Kedua template mengaktifkan laporan sukses (`DEPLOY_NOTIFY_SUCCESS=true`) dan membatasi notifikasi kegagalan yang sama selama dua menit (`DEPLOY_ALERT_COOLDOWN=2m`). Ubah `DISCORD_SUCCESS_GIF` dan `DISCORD_FAILURE_GIF` untuk mengganti GIF masing-masing laporan.

Installer tidak membuat atau menampilkan secret. Jika `DEPLOY_WEBHOOK_SECRET` tersedia di environment proses installer, nilainya didahulukan dari file. Saat instal ulang dengan `--force` tanpa secret baru, installer mempertahankan secret instance lama. Periksa hasil instalasi berikut.

| Lokasi | Fungsi |
| --- | --- |
| `/usr/local/bin/mtc-deployd` | Receiver GitHub |
| `/etc/systemd/system/mtc-deployd@.service` | Template service |
| `/etc/mtc-deployd/scripts/podman.sh` | Skrip yang dipanggil receiver |
| `/etc/mtc-deployd/mtc-emdash-staging.env` | Konfigurasi Git, listener, secret GitHub dan Discord opsional |
| `/etc/mtc-deployd/mtc-emdash-staging.app.env` | File aplikasi yang dibuat di langkah 4 |

```bash
sudo grep -E '^DEPLOY_(LISTEN|REPOSITORY|BRANCH|DIRECTORY|ENVIRONMENT|SCRIPT)=' \
  /etc/mtc-deployd/mtc-emdash-staging.env
sudo -u deploy /usr/local/bin/mtc-deployd check \
  -env-file /etc/mtc-deployd/mtc-emdash-staging.env
```

Periksa repository persis `LifeIsNeverFlatz/mtc-landing` termasuk kapitalisasi. Perbaiki kegagalan preflight sebelum lanjut. Perintah `check` memeriksa konfigurasi, checkout, branch dan skrip. Akses fetch diuji di langkah 2 dan build diuji di langkah 5.

## 4. Konfigurasi aplikasi dan storage

Sebagai **admin VPS**, buat file aplikasi hanya untuk instalasi baru. Salin template tanpa menimpa file lama.

```bash
sudo -u deploy sh -c 'umask 077 && cp -n /srv/mtc-emdash-staging/.env.example /etc/mtc-deployd/mtc-emdash-staging.app.env'
sudo -u deploy chmod 600 /etc/mtc-deployd/mtc-emdash-staging.app.env
sudo -u deploy nano /etc/mtc-deployd/mtc-emdash-staging.app.env
```

Isi dengan nilai aktual. Gunakan URL HTTPS final situs, bucket dan kredensial khusus staging.

```dotenv
STORAGE_DRIVER=s3
EMDASH_SITE_URL=https://staging.example.com
EMDASH_ENCRYPTION_KEY=GANTI_DENGAN_KEY_EMDASH
S3_ENDPOINT=https://s3.example.com
S3_ACCESS_KEY_ID=GANTI_ACCESS_KEY
S3_SECRET_ACCESS_KEY=GANTI_SECRET_KEY
S3_BUCKET_NAME=GANTI_BUCKET_STAGING
S3_REGION=us-east-1
```

Untuk instalasi baru, jalankan perintah berikut di terminal privat dan salin hasilnya ke `EMDASH_ENCRYPTION_KEY`. Simpan salinan aman. Untuk instalasi lama, gunakan kunci asli.

```bash
python3 -c 'import secrets; print("emdash_enc_v1_" + secrets.token_urlsafe(32))'
```

Skrip memilih `APP_ENV` dari argumen dan meneruskan file aplikasi ke Compose untuk build serta runtime. Hanya driver storage yang menjadi argumen build aplikasi. Secret GitHub tetap di file receiver. Bila memakai `STORAGE_DRIVER=local`, media berada di volume bersama SQLite. Ganti driver memerlukan rebuild dan tidak memindahkan media lama.

## 5. Deploy pertama dan siapkan admin

**Jika memindahkan situs lama**, cadangkan dan pulihkan SQLite beserta media, kunci enkripsi dan konfigurasi storage yang sesuai sebelum menjalankan aplikasi. Pertahankan nama project Compose agar volume lama tetap terpakai. Lewati seed untuk database yang sudah berisi konten.

Sebagai **admin VPS**, masuk kembali ke akun deploy. Biarkan hostname situs belum terbuka untuk umum.

```bash
sudo -iu deploy
export XDG_RUNTIME_DIR="/run/user/$(id -u)"
cd /srv/mtc-emdash-staging
/etc/mtc-deployd/scripts/podman.sh staging
podman ps
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:4322/_emdash/api/health
```

Harapkan status container `healthy` dan HTTP 200. Untuk volume baru yang memerlukan schema, konten dan media bawaan, jalankan sekali dalam container sebagai **deploy**.

```bash
cid=$(podman ps -q --filter label=com.docker.compose.project=mtc-emdash-staging \
  --filter label=com.docker.compose.service=web)
podman exec "$cid" node /app/scripts/seed.mjs --validate
podman exec "$cid" node /app/scripts/seed.mjs
```

Untuk schema tanpa konten contoh, tambahkan `--no-content` pada perintah kedua. Lihat [panduan seed](ENVIRONMENT-AND-SEED.md#initial-seed). Periksa media pada bucket yang benar. Jangan jalankan seed otomatis saat push.

```bash
exit
```

Siapkan akses terbatas ke hostname situs di langkah 7 sebelum membuat admin pertama. Jangan buka setup untuk publik.

## 6. Aktifkan receiver

Sebagai **admin VPS**, aktifkan service dan baca port yang dialokasikan installer.

```bash
sudo systemctl enable --now mtc-deployd@mtc-emdash-staging
sudo systemctl is-active mtc-deployd@mtc-emdash-staging
sudo grep '^DEPLOY_LISTEN=' /etc/mtc-deployd/mtc-emdash-staging.env
sudo journalctl -u mtc-deployd@mtc-emdash-staging -n 30 --no-pager
```

Jika listener tercatat `127.0.0.1:9081`, jalankan ini. Sesuaikan port bila berbeda.

```bash
curl -fsS http://127.0.0.1:9081/healthz
```

Respons `ok` menandakan receiver aktif. Endpoint kesehatan aplikasi tetap `/_emdash/api/health` di port situs.

## 7. Hubungkan Cloudflare Tunnel

Gunakan tunnel yang sudah berjalan di VPS bila tersedia. Untuk tunnel baru ikuti [panduan Cloudflare](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/get-started/create-remote-tunnel/).

1. Buka **Cloudflare Dashboard → Networking → Tunnels → Create a tunnel**. Beri nama misalnya `mtc-vps`.
2. Pilih Linux dan arsitektur VPS sesuai `uname -m`. Jalankan perintah instalasi dan pemasangan service dari dashboard sebagai admin VPS. Jaga kerahasiaan token tunnel.
3. Pastikan `sudo systemctl is-active cloudflared` menghasilkan `active` dan konektor di dashboard sudah terhubung.
4. Siapkan kebijakan Cloudflare Access yang hanya mengizinkan tim membuka `staging.example.com` sebelum menerbitkan situs. Tambahkan dua **Published application routes** pada tunnel. Pilih tipe HTTP untuk origin lokal.

| Hostname publik | Origin HTTP di VPS |
| --- | --- |
| `staging.example.com` | `127.0.0.1:4322` |
| `hooks-staging.example.com` | `127.0.0.1:9081` atau listener aktual |

5. Buka `https://staging.example.com/_emdash/admin`, selesaikan setup admin pertama, lalu periksa halaman CMS dan gambar. Pertahankan pembatasan staging sesuai kebutuhan tim.
6. Pastikan hostname webhook bisa dijangkau GitHub tanpa login interaktif, redirect, cache atau challenge browser. Receiver memvalidasi tanda tangan setiap POST. Jangan terapkan pengecualian webhook ke hostname situs.

Dari **laptop**, periksa jalur publik sebelum membuat webhook.

```bash
curl -i https://hooks-staging.example.com/healthz
curl -i -X POST https://hooks-staging.example.com/webhook -d '{}'
```

Harapkan `200 ok` untuk health dan `401 invalid signature` untuk POST tanpa tanda tangan. Jika respons berupa halaman HTML login, periksa route dan kebijakan Access.

## 8. Pasang GitHub Webhook

Buka **repository → Settings → Webhooks → Add webhook** dengan akses admin. Ikuti [panduan GitHub](https://docs.github.com/en/webhooks/using-webhooks/creating-webhooks).

| Kolom | Nilai staging |
| --- | --- |
| Payload URL | `https://hooks-staging.example.com/webhook` |
| Content type | `application/json` |
| Secret | Nilai `DEPLOY_WEBHOOK_SECRET` dari file receiver staging, tanpa nama variabel atau tanda kutip |
| SSL verification | Enable SSL verification |
| Events | Just the push event |
| Active | Dicentang |

Simpan webhook. Buka [Recent Deliveries](https://docs.github.com/en/webhooks/testing-and-troubleshooting-webhooks/viewing-webhook-deliveries) dan periksa event `ping`. Harapkan HTTP 200 dengan isi `pong`. Ping menguji koneksi dan secret. Pengujian build memerlukan push.

## 9. Buktikan deploy otomatis

Di **VPS**, pantau log sebelum mengirim perubahan.

```bash
sudo journalctl -fu mtc-deployd@mtc-emdash-staging
```

Di **laptop**, merge PR kecil ke `staging` sesuai alur tim. Jika push langsung diizinkan, gunakan checkout bersih yang sudah sesuai dengan remote dan jalankan contoh berikut.

```bash
git switch staging
git pull --ff-only origin staging
git status --short --branch
```

Pastikan tidak ada perubahan staged atau commit lokal lain sebelum membuat commit uji.

```bash
git commit --allow-empty -m "Test staging webhook"
git push origin staging
git rev-parse HEAD
```

Untuk merge PR, gunakan SHA hasil merge pada branch target.

1. GitHub menampilkan HTTP **202** untuk push staging. Ini berarti job diterima.
2. Di journal, cari `accepted deployment`, build, recreate, verifikasi kesehatan, lalu **`deployment completed`** untuk SHA yang sama. Push yang lebih baru dapat menggantikan job lama.
3. Tekan Ctrl+C untuk berhenti mengikuti log. Bandingkan SHA checkout VPS dengan nilai `after` di payload push. Pastikan aplikasi kembali HTTP 200 dan perubahan terlihat di situs.

```bash
sudo -u deploy git -C /srv/mtc-emdash-staging rev-parse HEAD
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:4322/_emdash/api/health
```

## 10. Tambahkan production

Setelah staging lolos, gunakan akun deploy dan tunnel yang sama di VPS ini. Pastikan `main` sudah berisi versi deploy yang disetujui. Isi `DEPLOY_WEBHOOK_SECRET` khusus production di salinan privat. Lewati perintah salin jika file privat sudah ada. Installer memperbarui binary, skrip dan template systemd bersama untuk kedua environment.

```bash
sudo install -d -m 0750 -o deploy -g deploy /srv/mtc-emdash-production
sudo -u deploy -H git clone --branch main git@github.com:LifeIsNeverFlatz/mtc-landing.git /srv/mtc-emdash-production
install -m 600 /srv/mtc-emdash-production/deploy/production.env.example "$HOME/mtc-production.env"
nano "$HOME/mtc-production.env"
sudo /srv/mtc-emdash-production/deploy/scripts/install.sh --user deploy --env production --no-start --env-file "$HOME/mtc-production.env"
sudo grep '^DEPLOY_LISTEN=' /etc/mtc-deployd/mtc-emdash-production.env
```

Ulangi langkah 4–9 dengan penggantian pada tabel awal. Buat `/etc/mtc-deployd/mtc-emdash-production.app.env` dengan URL, kunci, bucket dan kredensial production. Jalankan `/etc/mtc-deployd/scripts/podman.sh production` dari checkout production sebagai deploy. Verifikasi port 4321 dan gunakan unit `mtc-deployd@mtc-emdash-production`.

Tambahkan hostname situs dan receiver production di tunnel. Buat **webhook kedua** ke `https://hooks-prod.example.com/webhook` dengan secret production. GitHub mengirim push ke kedua receiver. Push ke `main` menghasilkan 202 di production dan 204 di staging. Uji melalui rilis yang disetujui tim.

## Operasional dan diagnosis

| Gejala | Pemeriksaan |
| --- | --- |
| 404 atau 405 | Gunakan POST ke `/webhook` tanpa slash tambahan. Pastikan hostname mengarah ke receiver. |
| 401 | Cocokkan secret instance di GitHub. Pastikan proxy meneruskan body asli dan header `X-Hub-Signature-256`. |
| 204 | Periksa `repository.full_name`, `ref`, event, penghapusan branch atau delivery duplikat. |
| 400 | Periksa JSON, SHA dan ukuran payload. Batas receiver 1 MiB. |
| 502 atau timeout | Uji kedua endpoint lokal, status cloudflared dan port origin aktual. |
| 202 tetapi deploy gagal | Cari tahap gagal di journal. Periksa akses SSH sebagai deploy, checkout bersih, branch aktif dan SHA terbaru di origin. |
| Build gagal | Periksa `df -h`, versi provider, akses registry dan log build. Jalankan skrip manual sebagai deploy di checkout yang benar. |
| Container unhealthy | Jalankan `podman ps -a` lalu `podman logs --tail 100 ID_CONTAINER` sebagai deploy. Periksa file aplikasi, kunci, storage dan izin volume. |
| Konten terlihat kosong | Pastikan user Podman, project Compose dan volume benar sebelum melakukan seed. |
| Setelah reboot | Cek service receiver, tunnel dan health situs secara terpisah. Jika web belum aktif, jalankan skrip manual langkah 5. Receiver tidak membangun ulang web saat startup. |

- **Retry.** Setelah memperbaiki penyebab, pilih **Redeliver** pada delivery gagal yang masih menunjuk commit terbaru. Jika branch sudah bergerak, verifikasi delivery terbaru. Receiver menolak SHA lama dan perubahan non-fast-forward.
- **Rollback.** Jika skrip gagal, runner mencoba mengembalikan checkout Git. Image, container, SQLite dan media tidak otomatis kembali. Periksa versi aktif. Untuk mengembalikan kode, buat revert melalui alur PR tim. Pulihkan data dari backup yang sesuai bila perlu. Jangan hapus volume `cms-data`.
- **Perubahan konfigurasi.** Setelah mengedit file receiver, jalankan `check` lalu restart unit terkait. Untuk notifikasi opsional, isi `DISCORD_WEBHOOK_URL` di file receiver. Setelah mengubah file aplikasi, jalankan ulang skrip Podman sebagai deploy.
- **Pembaruan deployd.** Push aplikasi tidak memasang ulang binary, unit atau skrip di `/etc`. Dari versi yang sudah ditinjau jalankan `sudo /srv/mtc-emdash-staging/deploy/scripts/install.sh --binary-only` lalu restart setiap instance aktif saat tidak ada deploy berjalan. Opsi ini mempertahankan file instance.
- **Perbedaan dari webhook-deploy.** Handler HMAC, antrean, pembatalan build, pemeriksaan Git, rollback checkout dan notifikasi Discord memakai implementasi asal. Salinan ini mandiri. Default CLI, path instalasi, nama unit dan template environment disesuaikan. Skrip hanya membangun dan mengganti `web`, menunggu status `healthy` dan tidak menjalankan Redis, worker, migrasi, seed atau pembersihan image global.
