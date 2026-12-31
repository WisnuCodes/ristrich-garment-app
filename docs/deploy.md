# Tutorial deploy Ristrich Garment ke Railway dan Vercel

Ikuti dari atas ke bawah. Urutannya penting, karena alamat dari satu langkah dipakai di langkah berikutnya.

| Bagian | Tempat | Nama layanan |
|---|---|---|
| Database MySQL | Railway | `MySQL` |
| Backend Laravel (`project-be`) | Railway | `backend` |
| WebSocket / Reverb (`project-be`) | Railway | `reverb` |
| Frontend React (`project-fe`) | Vercel | bebas |

Cara WebSocket bekerja: backend mengirim kabar ke `reverb`, lalu `reverb` meneruskannya ke browser. Browser terhubung langsung ke `reverb` di Railway, bukan lewat Vercel. Tidak perlu layanan antrean (queue worker), karena kabar dikirim saat itu juga.

Catat tiga alamat ini sambil jalan:

| Nama di tutorial | Didapat di | Contoh |
|---|---|---|
| ALAMAT-BACKEND | Langkah 3 | `backend-production-1a2b.up.railway.app` |
| ALAMAT-REVERB | Langkah 4 | `reverb-production-3c4d.up.railway.app` |
| ALAMAT-VERCEL | Langkah 6 | `ristrich-garment.vercel.app` |

## 1. Persiapan di laptop

1. Jalankan web di laptop, lalu masuk sebagai admin. Buka `http://localhost:5173/akun`, bagian **Kata sandi**, dan ganti kata sandi bawaan. Ulangi untuk setiap akun admin.
2. Ganti data contoh ini dengan data asli:
   - Nomor WhatsApp dan telepon di `project-fe/src/constants/kontak.js`
   - NIB di `project-fe/src/components/organisms/Footer.jsx`
   - Data workshop di `project-be/config/workshop.php`
3. Commit dan push ke `main`. Railway dan Vercel mengambil kode dari GitHub, bukan dari laptop.
4. Pastikan tiga berkas ini ada di folder utama proyek: `railway-backend.env`, `railway-reverb.env`, dan `vercel.env`. Kalau tidak ada, buat dari [lampiran](#lampiran-isi-berkas-variabel).

Berkas `.env` berisi rahasia. Jangan dikirim ke siapa pun dan jangan dimasukkan ke Git.

## 2. Railway: buat proyek dan MySQL

1. Buka railway.com, lalu masuk dengan akun GitHub pemilik repo.
2. Buat **New Project**, lalu pilih database **MySQL**.
3. Tunggu sampai MySQL aktif. Biarkan namanya `MySQL`, huruf besar kecilnya harus sama, karena variabel backend merujuk ke nama itu.

## 3. Railway: backend

1. Di proyek yang sama, tambahkan layanan baru dari **GitHub Repo**, lalu pilih repo ini. Kalau repo tidak muncul, beri izin Railway untuk membacanya di pengaturan GitHub App.
2. Ganti nama layanan menjadi `backend`. Deploy pertama boleh gagal, karena pengaturannya belum lengkap.
3. Buka **Settings**, lalu isi **Root Directory** dengan `/project-be`.
4. Di **Settings > Networking > Public Networking**, klik **Generate Domain**. Catat sebagai ALAMAT-BACKEND.
5. Klik kanan area kosong di kanvas proyek, tambahkan **Volume**, lalu hubungkan ke `backend`. Isi mount path dengan `/app/storage/app`. Tanpa volume, semua file upload hilang setiap deploy ulang.
6. Buka **Variables > RAW Editor**. Tempel seluruh isi `railway-backend.env`. Biarkan `ALAMAT-VERCEL` dulu, itu diisi di langkah 7.
7. Klik **Deploy** untuk menerapkan perubahan.

Tabel database dibuat otomatis saat backend menyala.

**Cek:** buka `https://ALAMAT-BACKEND`. Harus muncul tulisan dengan `"status":"online"`. Kalau tidak, buka log deploy layanan `backend`.

## 4. Railway: WebSocket (Reverb)

1. Tambahkan layanan lagi dari **GitHub Repo** yang sama, lalu beri nama `reverb` (huruf kecil semua).
2. Di **Settings**, isi **Root Directory** dengan `/project-be`.
3. Di **Settings**, bagian **Deploy**, isi **Custom Start Command**:

   ```
   php artisan reverb:start --host=0.0.0.0 --port=$PORT
   ```

4. Buka **Variables > RAW Editor**, lalu tempel seluruh isi `railway-reverb.env`.
5. Di **Settings > Networking**, klik **Generate Domain**. Kalau diminta port, isi `8080`. Catat sebagai ALAMAT-REVERB.
6. Klik **Deploy**, lalu deploy ulang juga layanan `backend` supaya ia mengenal alamat Reverb.

**Cek:** log `reverb` harus memuat `Starting server on 0.0.0.0:8080`.

## 5. Pindahkan data dari laptop

Lakukan sekali saja, sebelum web dipakai. Langkah ini **menimpa isi database di Railway**. Kalau diulang setelah ada pesanan masuk, pesanan itu hilang.

1. Di Railway, buka layanan `MySQL`, lalu aktifkan **Settings > Networking > Public Access**.
2. Buka **Variables** dan lihat `MYSQL_PUBLIC_URL`. Susunannya:

   ```
   mysql://USER:SANDI@HOST:PORT/DATABASE
   ```

3. Buka **Command Prompt**, bukan PowerShell, karena tanda `<` tidak berfungsi di PowerShell. Kalau `mysqldump` tidak dikenal, buka lewat tombol **Terminal** di Laragon.
4. Ambil data dari laptop:

   ```
   mysqldump -u root restrich --result-file=%USERPROFILE%\restrich.sql
   ```

5. Kirim ke Railway. Ganti HOST, PORT, USER, dan DATABASE, lalu masukkan SANDI saat diminta:

   ```
   mysql -h HOST -P PORT -u USER -p DATABASE < %USERPROFILE%\restrich.sql
   ```

6. Matikan lagi **Public Access**.
7. Hapus `restrich.sql` dari folder pengguna, karena berisi data pelanggan.

Foto produk dan portofolio yang di-upload di laptop tidak ikut pindah. Upload ulang setelah langkah 7 lewat **Admin > Konten situs**.

## 6. Vercel: frontend

1. Isi dulu `vercel.env` di laptop: ganti `ALAMAT-BACKEND` dan `ALAMAT-REVERB` dengan alamat asli. `VITE_REVERB_HOST` ditulis **tanpa** `https://`, dan `VITE_API_URL` berakhiran `/api`.
2. Buka vercel.com, masuk dengan akun GitHub yang sama, lalu buat **Project** baru dan klik **Import** di sebelah repo ini.
3. Di **Root Directory**, klik **Edit**, lalu pilih `project-fe`. Framework harus terbaca **Vite**.
4. Buka **Environment Variables**, lalu tempel seluruh isi `vercel.env` di kolom **Key**. Semua baris terisi otomatis.
5. Klik **Deploy**. Catat alamatnya sebagai ALAMAT-VERCEL.
6. Di pengaturan proyek, ganti nilai `VITE_SITE_URL` menjadi `https://ALAMAT-VERCEL`, lalu pilih **Redeploy**. Perubahan variabel di Vercel baru berlaku setelah redeploy.

Halaman sudah terbuka, tetapi data belum muncul. Itu wajar sampai langkah 7 selesai.

## 7. Sambungkan backend ke Vercel

1. Di Railway, buka `backend` > **Variables**.
2. Isi dua variabel ini dengan alamat Vercel asli, **tanpa** `/` di akhir:

   ```
   FRONTEND_URL=https://ALAMAT-VERCEL
   CORS_ALLOWED_ORIGINS=https://ALAMAT-VERCEL
   ```

3. Klik **Deploy**.

## 8. Cek hasil

- [ ] Beranda dan halaman produk menampilkan data.
- [ ] Refresh di `/lacak` tidak menjadi 404.
- [ ] Admin bisa masuk dengan kata sandi baru.
- [ ] Upload foto produk berhasil, dan fotonya tetap ada setelah `backend` di-deploy ulang.
- [ ] Chat masuk tanpa refresh. Buka web sebagai pelanggan, dan sebagai admin di jendela penyamaran, lalu kirim pesan.

Untuk melihat sambungan WebSocket, tekan **F12**, buka **Network > WS**, lalu muat ulang halaman. Alamatnya harus `wss://ALAMAT-REVERB/...` dengan status `101`.

## 9. Kalau ada masalah

| Gejala | Penyebab dan perbaikan |
|---|---|
| Deploy Railway gagal sejak awal | **Root Directory** belum `/project-be` |
| Backend error 500 | Lihat log `backend`. Biasanya `APP_KEY` kosong, atau nama layanan database bukan `MySQL` |
| Data tidak muncul, ada error CORS | `CORS_ALLOWED_ORIGINS` salah atau berakhiran `/` |
| Data tidak muncul, error 404 | `VITE_API_URL` kurang `/api` |
| WebSocket menuju `127.0.0.1` | Variabel Vercel belum diisi, atau belum **Redeploy** |
| WebSocket gagal atau 502 | Layanan `reverb` mati, atau target port domainnya bukan `8080` |
| WebSocket tersambung, tetapi pesan tidak masuk | `REVERB_APP_ID`, `REVERB_APP_KEY`, atau `REVERB_APP_SECRET` berbeda antara `backend` dan `reverb`, atau `backend` belum di-deploy ulang setelah langkah 4 |
| Foto hilang setelah deploy | Volume belum terpasang di `/app/storage/app` |
| Vercel menolak deploy | Pembuat commit terakhir bukan pemilik akun Vercel. Commit dengan akun GitHub yang sama |

## 10. Update berikutnya

Push ke `main`. Railway dan Vercel deploy ulang otomatis, dan perubahan tabel database ikut dijalankan. Langkah 5 tidak perlu diulang.

## 11. Batasan paket gratis

- **Kredit Railway:** masa percobaan $5 untuk 30 hari, setelah itu paket Free. Kalau kredit habis, semua layanan berhenti sampai periode berikutnya.
- **Volume:** paket Free hanya memberi 1 volume, sedangkan susunan ini memakai 2 (MySQL dan file upload). Sebelum masa percobaan habis, naikkan paket atau pindahkan file upload ke bucket. Pilihan bucket perlu perubahan kode.
- **Layanan tidur:** layanan yang lama sepi bisa tertidur, jadi kunjungan pertama bisa lambat atau gagal sekali.
- **Email:** SMTP diblokir di paket gratis, dan `MAIL_MAILER=log` hanya mencatat email di log. Jadi tautan lupa sandi belum sampai ke pelanggan. Solusinya layanan email lewat HTTPS.
- **Vercel Hobby:** paket gratis ini ditujukan untuk pemakaian pribadi. Baca ketentuannya sebelum dipakai untuk usaha.

## Lampiran: isi berkas variabel

`railway-backend.env`. Buat `APP_KEY` dengan `php artisan key:generate --show` di folder `project-be`, dan isi dua nilai Reverb dengan teks acak yang panjang:

```
APP_NAME="Ristrich Garment"
APP_ENV=production
APP_DEBUG=false
APP_KEY=hasil-key-generate
APP_URL=https://${{RAILWAY_PUBLIC_DOMAIN}}
FRONTEND_URL=https://ALAMAT-VERCEL
CORS_ALLOWED_ORIGINS=https://ALAMAT-VERCEL
LOG_CHANNEL=stderr
RAILPACK_PHP_EXTENSIONS=pdo_mysql,gd,zip,pcntl,bcmath,exif

DB_CONNECTION=mysql
DB_HOST=${{MySQL.MYSQLHOST}}
DB_PORT=${{MySQL.MYSQLPORT}}
DB_DATABASE=${{MySQL.MYSQLDATABASE}}
DB_USERNAME=${{MySQL.MYSQLUSER}}
DB_PASSWORD=${{MySQL.MYSQLPASSWORD}}

SESSION_DRIVER=database
CACHE_STORE=database
QUEUE_CONNECTION=database
MAIL_MAILER=log

BROADCAST_CONNECTION=reverb
REVERB_APP_ID=ristrich
REVERB_APP_KEY=teks-acak-1
REVERB_APP_SECRET=teks-acak-2
REVERB_HOST=${{reverb.RAILWAY_PUBLIC_DOMAIN}}
REVERB_PORT=443
REVERB_SCHEME=https
```

`railway-reverb.env`: sama persis dengan `railway-backend.env`, ditambah dua baris ini:

```
PORT=8080
RAILPACK_SKIP_MIGRATIONS=true
```

`vercel.env`. `VITE_REVERB_APP_KEY` harus sama dengan `REVERB_APP_KEY`. Jangan pernah memasukkan `REVERB_APP_SECRET` di sini:

```
VITE_API_URL=https://ALAMAT-BACKEND/api
VITE_SITE_URL=https://ALAMAT-VERCEL
VITE_REVERB_APP_KEY=sama-dengan-REVERB_APP_KEY
VITE_REVERB_HOST=ALAMAT-REVERB
VITE_REVERB_PORT=443
VITE_REVERB_SCHEME=https
```
