# Back-End — API Transaksi Mie Ayam Paddock

Dokumentasi *learning path* Full-Stack bagian server. Untuk gambaran proyek dan arsitektur keseluruhan, lihat [README utama](../README.md).

REST API untuk katalog menu, pesanan, pembayaran, laporan penjualan, dan penerusan permintaan ke layanan AI. Express 5, Knex, PostgreSQL.

## Isi folder

| Berkas | Keterangan |
| --- | --- |
| `src/app.js` | Titik masuk tunggal: middleware, pendaftaran router, penanganan galat |
| `src/db.js` | Koneksi Knex dan fungsi penyiapan basis data |
| `src/auth.js` | Middleware `requireCashier` dan pembaca token |
| `src/validation.js` | Validasi dan normalisasi masukan |
| `src/errors.js` | Kelas `HttpError` |
| `src/routes/` | `auth`, `menus`, `orders`, `reports`, `ai` |
| `src/services/` | Logika transaksi, pembayaran, laporan, autentikasi |
| `src/migrations/` | Tiga migrasi Knex |
| `src/data/menus.js` | Katalog menu yang disinkronkan saat migrasi |
| `scripts/migrate.js` | Menjalankan migrasi dan menyinkronkan menu |
| `scripts/kasir.js` | Membuat akun kasir atau mengganti passwordnya |
| `test/api.test.js` | 19 pengujian otomatis |

## Menjalankan

```bash
npm install
npm run migrate      # cukup sekali, membuat tabel dan mengisi data menu
npm run kasir        # membuat akun kasir pertama
npm run dev
```

`.env` berada di **akar repositori**, bukan di folder ini:

```
DATABASE_URL=postgresql://user:password@host/nama_db
AI_SERVICE_URL=http://127.0.0.1:8080
PORT=3000
```

Verifikasi: `http://localhost:3000/api/v1/menus` menampilkan daftar menu.

### Catatan basis data

Hanya PostgreSQL yang dipakai, baik di komputer sendiri maupun *online*. SQLite tidak lagi digunakan karena berkasnya tidak bertahan di lingkungan *serverless*. `better-sqlite3` tetap terdaftar sebagai `optionalDependencies` agar `npm install` tidak gagal di komputer tanpa kompilator C++.

Migrasi **tidak** berjalan otomatis saat server menyala. Jalankan `npm run migrate` secara manual setelah ada migrasi baru.

## Endpoint

Seluruh endpoint berawalan `/api/v1`. Kontrak lengkap beserta format balasan ada di [`docs/kontrak-api-backend.md`](../docs/kontrak-api-backend.md).

| Method | Path | Akses | Keterangan |
| --- | --- | --- | --- |
| `GET` | `/health` | publik | Status layanan |
| `POST` | `/auth/register` | publik | Daftar akun kasir, langsung masuk |
| `POST` | `/auth/login` | publik | Masuk, mengembalikan token |
| `POST` | `/auth/password` | publik | Ganti password, memerlukan password lama |
| `POST` | `/auth/logout` | kasir | Mengakhiri sesi |
| `GET` | `/menus` | publik | Katalog menu |
| `GET` | `/orders?status=pending` | publik | Antrean, rincian disembunyikan bila tanpa token |
| `GET` | `/orders?status=paid&date=` | kasir | Riwayat transaksi lunas |
| `POST` | `/orders` | publik | Membuat pesanan baru |
| `GET` | `/orders/:id` | publik | Satu pesanan |
| `PATCH` | `/orders/:id` | kasir | Mengubah isi pesanan atau tipe pesanan |
| `POST` | `/orders/:id/payments` | kasir | Mencatat pembayaran |
| `GET` | `/reports/sales?from=&to=` | kasir | Laporan penjualan |
| `POST` | `/ai/chat` | publik | Diteruskan ke layanan AI, peran ditentukan token |
| `POST` | `/ai/recommend` | publik | Diteruskan ke layanan AI |

### Autentikasi

Token dikirim pada header `Authorization: Bearer <token>`, disimpan di tabel sesi beserta waktu kedaluwarsa. Middleware `requireCashier` menolak permintaan tanpa token yang sah dengan kode `401`.

Dua endpoint memperlakukan token secara khusus:

- `GET /orders?status=pending` tetap dapat diakses tanpa token, tetapi balasannya hanya memuat `id`, `queue_number`, dan `status`. Rincian pesanan dan harga hanya muncul bila token kasir disertakan.
- `POST /ai/chat` menentukan peran berdasarkan ada tidaknya token kasir yang sah. Nilai `role` yang dikirim klien **diabaikan**, sehingga pelanggan tidak dapat menyamar untuk memperoleh data penjualan.

### Penanganan galat

Seluruh galat dikembalikan dalam bentuk `{ "message": "..." }`. Kegagalan menghubungi layanan AI dibalas `503`, balasan yang tidak dikenali dibalas `502`, dan masukan yang tidak sah dibalas `400`.

## Pengujian

```bash
TEST_DATABASE_URL=postgresql://user:pass@host/nama_db_test npm test
```

Gunakan basis data terpisah yang kosong. Rincian ada di [`docs/pengujian.md`](../docs/pengujian.md).

## Deployment

Di-*deploy* ke Vercel dengan **Root Directory** `backEnd`. Vercel mengenali Express dari `src/app.js` yang mengekspor `app` sebagai *default export*. `app.listen()` hanya dipanggil saat variabel `VERCEL` tidak tersedia, yaitu ketika dijalankan di komputer sendiri.

Variabel lingkungan yang diperlukan: `DATABASE_URL` dan `AI_SERVICE_URL`.
