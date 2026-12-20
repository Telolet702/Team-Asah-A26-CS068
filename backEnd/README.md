# Back-End Kasir Mie Ayam Paddock Blatuk

REST API untuk menu, pesanan, dan pembayaran. Express 5, Knex, SQLite (lokal) atau PostgreSQL (online).

## Menjalankan

Perlu Node.js 22 atau lebih baru.

```
npm install
npm run dev
```

Server berjalan di `http://localhost:3000/api/v1`. Tabel dan 24 menu dibuat otomatis saat server pertama kali dijalankan.

## Akun kasir

Halaman kasir memerlukan login, customer tidak. Belum ada akun bawaan. Buat akun dari halaman login kasir (**Belum punya akun? Daftar**), dan ganti password di sana juga (**Ganti password**, wajib password lama).

Lupa password? Jalankan `npm run kasir`, lalu isi username yang sama dengan password baru. Akun tersimpan di database yang ditunjuk `DATABASE_URL`, sehingga setiap anggota tim perlu membuat akun di komputernya sendiri.

## Konfigurasi

Konfigurasi dibaca dari `.env` di root repositori. Tanpa `.env`, server memakai nilai bawaan berikut.

| Variabel | Bawaan | Keterangan |
| --- | --- | --- |
| `PORT` | `3000` | Harus sama dengan port di `VITE_API_URL` milik front-end |
| `DATABASE_URL` | `sqlite:///kasir_paddock.db` | Untuk online: `postgresql://user:password@host/nama_db` |

## Pengujian

```
npm test
```

Pengujian memakai SQLite di memori, sehingga data aplikasi tidak tersentuh. Untuk menguji dengan PostgreSQL, isi `TEST_DATABASE_URL` dengan database kosong khusus pengujian.

## Struktur

- `src/routes/`: alamat API dan pemeriksaan input
- `src/auth.js`: penjaga endpoint khusus kasir
- `src/services/`: logika pesanan, pembayaran, login, dan laporan penjualan
- `scripts/kasir.js`: membuat akun kasir atau mengatur ulang password yang terlupa
- `src/data/menus.js`: daftar menu dan harga. Ubah harga di sini, lalu jalankan ulang server
- `src/migrations/`: struktur tabel. Setelah dipakai tim, jangan ubah file lama; tambahkan file baru (`002_...js`)

Kontrak API lengkap: [docs/kontrak-api-backend.md](../docs/kontrak-api-backend.md)
