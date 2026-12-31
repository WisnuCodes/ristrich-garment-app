# Panduan deploy: Railway dan Vercel

| Bagian | Tempat |
|---|---|
| MySQL, backend Laravel, WebSocket (Reverb) | Railway, 3 layanan |
| Frontend React | Vercel |

Browser pelanggan terhubung langsung ke Reverb di Railway. Vercel hanya menyajikan halaman web.

Jangan pernah menyimpan `APP_KEY`, `REVERB_APP_SECRET`, atau berkas `.env` di Git.

## 1. Railway: MySQL

1. Masuk ke railway.com dengan GitHub, lalu buat **New Project**.
2. Tambahkan **MySQL**. Biarkan namanya `MySQL`, karena variabel backend merujuk ke nama itu.

## 2. Railway: backend

1. Tambahkan layanan dari **GitHub Repo**, lalu beri nama `backend`.
2. **Settings > Root Directory:** `/project-be`
3. **Settings > Networking > Generate Domain.** Catat sebagai ALAMAT-BACKEND.
4. Tambahkan **Volume** dengan mount path `/app/storage/app`, supaya file upload tidak hilang saat deploy ulang.
5. Isi **Variables** lewat Raw Editor. Buat `APP_KEY` dengan `php artisan key:generate --show`, dan isi dua nilai Reverb dengan teks acak.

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

Tabel database dibuat otomatis saat backend menyala.

## 3. Railway: WebSocket (Reverb)

1. Tambahkan layanan lagi dari repo yang sama. Namanya harus `reverb`.
2. **Settings > Root Directory:** `/project-be`
3. **Settings > Custom Start Command:**

   ```
   php artisan reverb:start --host=0.0.0.0 --port=$PORT
   ```

4. **Variables:** sama dengan backend, ditambah `PORT=8080`. Nilai `REVERB_APP_ID`, `REVERB_APP_KEY`, dan `REVERB_APP_SECRET` harus sama persis.
5. **Generate Domain** dengan target port `8080`. Catat sebagai ALAMAT-REVERB.
6. Deploy ulang `reverb`, lalu `backend`.

## 4. Pindahkan data dari laptop

Lakukan sekali saja sebelum web dipakai, karena isi database di Railway akan tertimpa.

1. Ganti kata sandi semua akun admin yang masih bawaan.
2. Di layanan MySQL, aktifkan **Settings > Networking > Public Access**, lalu lihat `MYSQL_PUBLIC_URL`. Isinya `mysql://USER:SANDI@HOST:PORT/DATABASE`.
3. Jalankan di Command Prompt, bukan PowerShell:

   ```
   mysqldump -u root restrich --result-file=%USERPROFILE%\restrich.sql
   mysql -h HOST -P PORT -u USER -p DATABASE < %USERPROFILE%\restrich.sql
   ```

4. Matikan lagi **Public Access**.

Foto yang di-upload di laptop tidak ikut pindah. Upload ulang lewat admin.

## 5. Vercel: frontend

1. Masuk ke vercel.com dengan GitHub, pilih **New Project**, lalu pilih repo ini.
2. **Root Directory:** `project-fe`. Framework: **Vite**.
3. Isi **Environment Variables**, lalu **Deploy**. `VITE_REVERB_HOST` ditulis tanpa `https://`.

```
VITE_API_URL=https://ALAMAT-BACKEND/api
VITE_SITE_URL=https://ALAMAT-VERCEL
VITE_REVERB_APP_KEY=sama-dengan-REVERB_APP_KEY
VITE_REVERB_HOST=ALAMAT-REVERB
VITE_REVERB_PORT=443
VITE_REVERB_SCHEME=https
```

4. Setelah alamat Vercel keluar, betulkan `VITE_SITE_URL`, lalu **Redeploy**. Variabel Vercel baru berlaku setelah redeploy.
5. Kembali ke `backend` di Railway. Isi `FRONTEND_URL` dan `CORS_ALLOWED_ORIGINS` dengan alamat Vercel, tanpa `/` di akhir.

## 6. Cek WebSocket

Buka web sebagai pelanggan, dan sebagai admin di jendela penyamaran, lalu kirim chat. Pesan harus muncul tanpa refresh. Kalau tidak, buka **F12 > Network > WS**.

| Gejala | Penyebab |
|---|---|
| Alamat masih `127.0.0.1` | Variabel Vercel belum diisi atau belum redeploy |
| Koneksi gagal atau 502 | Layanan `reverb` mati, atau target port bukan 8080 |
| Tersambung, tetapi pesan tidak masuk | Nilai `REVERB_APP_...` berbeda antar layanan |
| Error CORS | `CORS_ALLOWED_ORIGINS` salah atau berakhiran `/` |

## Batasan paket gratis Railway

- Maksimal 3 layanan, dan susunan ini memakai semuanya.
- Setelah masa percobaan 30 hari, volume tinggal 1, sedangkan susunan ini memakai 2 (MySQL dan file upload).
- SMTP diblokir, jadi email perlu layanan pengirim lewat HTTPS.
