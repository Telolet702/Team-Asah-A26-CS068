# Kontrak API Back-End

Alamat dasar: `http://localhost:3000/api/v1`

| Metode | Alamat | Fungsi | Login kasir |
| --- | --- | --- | --- |
| POST | `/auth/register` | Mendaftar akun kasir baru | Tidak |
| POST | `/auth/login` | Masuk sebagai kasir | Tidak |
| POST | `/auth/password` | Mengganti password | Tidak, wajib password lama |
| POST | `/auth/logout` | Keluar | Ya |
| GET | `/menus` | Daftar menu dan harga | Tidak |
| POST | `/orders` | Membuat pesanan | Tidak |
| GET | `/orders` | Antrean kasir atau riwayat harian | Ya, kecuali antrean ringkas |
| GET | `/orders/:id` | Detail satu pesanan | Tidak |
| PATCH | `/orders/:id` | Mengubah isi atau jenis pesanan | Ya |
| POST | `/orders/:id/payments` | Konfirmasi pembayaran tunai/QRIS | Ya |
| GET | `/reports/sales` | Ringkasan penjualan untuk dashboard | Ya |

**Aturan umum**

- Nominal berupa bilangan bulat rupiah. Waktu dalam UTC (ISO 8601), sedangkan `order_date` memakai tanggal WITA.
- Semua kesalahan berbentuk `{ "message": "..." }` dan pesannya dapat langsung ditampilkan ke pengguna.
- Kode status: `400` input tidak valid, `401` belum login atau sesi berakhir, `404` tidak ditemukan, `409` pesanan tidak dapat diubah karena sudah lunas atau username sudah dipakai, `429` terlalu banyak percobaan.
- Endpoint yang memerlukan login harus menerima header `Authorization: Bearer <token>`.

## POST /auth/register

Siapa saja boleh mendaftar dari halaman login kasir.

```json
{ "username": "budi", "name": "Budi", "password": "..." }
```

- `username` 3-40 karakter: huruf, angka, titik, garis bawah, atau tanda hubung. Disimpan dalam huruf kecil.
- `name` 1-40 karakter, `password` minimal 8 karakter.

Respons `201` sama dengan `POST /auth/login`, sehingga akun baru langsung masuk. Username yang sudah dipakai ditolak dengan `409` dan akun lamanya tidak berubah. Paling banyak 10 pendaftaran per alamat IP dalam 15 menit.

## POST /auth/login

```json
{ "username": "budi", "password": "..." }
```

Respons `200`:

```json
{ "token": "...", "expires_at": "2026-12-16T16:00:00.000Z", "cashier": { "username": "budi", "name": "Budi" } }
```

Token berlaku 12 jam. Setelah 10 kali gagal dalam 15 menit, percobaan berikutnya untuk username itu dari alamat IP yang sama ditolak dengan `429`.

## POST /auth/password

```json
{ "username": "budi", "old_password": "...", "new_password": "..." }
```

Respons `204` tanpa isi. Password lama yang salah ditolak dengan `401`, dan batas percobaannya sama dengan login. Semua token akun itu dimatikan, jadi perangkat yang sedang masuk harus login lagi.

## POST /auth/logout

Mematikan token yang dikirim. Respons `204` tanpa isi.

## GET /menus

```json
[{ "id": 1, "name": "Mie Ayam", "price": 18000, "category": "Makanan", "image": "/img/mie_Ayam.jpg" }]
```

`image` adalah lokasi gambar di folder `public` milik front-end customer.

## POST /orders

```json
{
  "customer_name": "Meja 4",
  "order_type": "dine_in",
  "items": [{ "menu_id": 1, "qty": 2 }, { "menu_id": 10, "qty": 1 }]
}
```

- `customer_name` opsional, maksimal 40 karakter.
- `order_type` opsional: `dine_in` (makan di tempat, bawaan) atau `takeaway` (bawa pulang).
- `qty` berupa bilangan bulat 1 sampai 99.
- Total selalu dihitung server dari harga di database.

Respons `201` berisi objek pesanan di bawah ini.

## Objek pesanan

Dipakai oleh semua endpoint `/orders`.

```json
{
  "id": 1,
  "queue_number": 1,
  "order_date": "2026-12-15",
  "customer_name": "Meja 4",
  "order_type": "dine_in",
  "status": "pending",
  "total": 41000,
  "created_at": "2026-12-15T04:15:21.553Z",
  "paid_at": null,
  "items": [
    { "menu_id": 1, "name": "Mie Ayam", "price": 18000, "qty": 2, "subtotal": 36000 },
    { "menu_id": 10, "name": "Es Teh", "price": 5000, "qty": 1, "subtotal": 5000 }
  ],
  "payments": []
}
```

- `status`: `pending` (belum lunas) atau `paid` (lunas).
- `queue_number` dimulai lagi dari 1 setiap hari.
- `payments` berisi satu pembayaran setelah pesanan lunas: `{ id, method, amount, cash_received, change, paid_at }`.

## GET /orders

| Parameter | Keterangan |
| --- | --- |
| `status` | `pending` untuk antrean, `paid` untuk riwayat. Tanpa parameter ini, keduanya tampil |
| `date` | Tanggal pesanan `YYYY-MM-DD`. Bawaannya hari ini (WITA) |

Tanpa header `Authorization`, hanya `status=pending` yang boleh dipanggil dan isinya dibatasi menjadi `{ id, queue_number, status }`. Ini dipakai halaman customer untuk menghitung posisi antrean.

Untuk kasir, respons berupa array objek pesanan. Antrean diurutkan dari nomor terkecil, riwayat dari yang terakhir dibayar.

Untuk antrean real-time, front-end memanggil `GET /orders?status=pending` secara berkala, misalnya setiap 5 detik.

## PATCH /orders/:id

```json
{ "order_type": "takeaway", "items": [{ "menu_id": 1, "qty": 3 }] }
```

- Kirim salah satu atau keduanya.
- `items` menggantikan seluruh isi pesanan, jadi menu yang tidak disertakan akan terhapus.
- Hanya bisa selama pesanan belum lunas.

## POST /orders/:id/payments

```json
{ "method": "cash", "cash_received": 50000 }
```

| Kolom | Keterangan |
| --- | --- |
| `method` | Wajib: `cash` atau `qris` |
| `cash_received` | Opsional, hanya untuk tunai. Jika dikirim, tidak boleh kosong atau kurang dari total |

Respons `200` berisi objek pesanan ditambah `already_paid`. Jika tombol Lunas ditekan dua kali, permintaan kedua tidak mencatat pembayaran baru dan mengembalikan `already_paid: true`.

## GET /reports/sales

Contoh: `/reports/sales?from=2026-12-01&to=2026-12-31`. `from` dan `to` wajib, berformat `YYYY-MM-DD`, maksimal 366 hari.

```json
{
  "from": "2026-12-01",
  "to": "2026-12-31",
  "revenue": 41000,
  "transactions": 1,
  "daily": [{ "date": "2026-12-01", "revenue": 41000, "transactions": 1 }],
  "methods": [{ "method": "cash", "revenue": 41000, "transactions": 1 }, { "method": "qris", "revenue": 0, "transactions": 0 }],
  "menus": [{ "menu_id": 1, "name": "Mie Ayam", "qty": 2, "revenue": 36000 }]
}
```

- Hanya menghitung pesanan lunas, dikelompokkan menurut `order_date` (WITA).
- `daily` memuat semua tanggal dalam rentang, termasuk yang tidak ada penjualan.
- Jika `from` sama dengan `to` (laporan satu hari), respons juga memuat `hourly`: 24 baris `{ "hour": 0-23, "revenue", "transactions" }` menurut jam pesanan dibuat (WITA), termasuk jam tanpa penjualan. Untuk rentang lebih dari satu hari, `hourly` tidak dikirim.
- `menus` diurutkan dari jumlah terjual terbanyak.
