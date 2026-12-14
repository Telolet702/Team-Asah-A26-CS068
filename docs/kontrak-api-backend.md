# Kontrak API Back-End

Alamat dasar: `http://localhost:3000/api/v1`

| Metode | Alamat | Fungsi |
| --- | --- | --- |
| GET | `/menus` | Daftar menu dan harga |
| POST | `/orders` | Membuat pesanan |
| GET | `/orders` | Antrean kasir atau riwayat harian |
| GET | `/orders/:id` | Detail satu pesanan |
| PATCH | `/orders/:id` | Mengubah isi atau jenis pesanan |
| POST | `/orders/:id/payments` | Konfirmasi pembayaran tunai/QRIS |

**Aturan umum**

- Nominal berupa bilangan bulat rupiah. Waktu dalam UTC (ISO 8601), sedangkan `order_date` memakai tanggal WIB.
- Semua kesalahan berbentuk `{ "message": "..." }` dan pesannya dapat langsung ditampilkan ke pengguna.
- Kode status: `400` input tidak valid, `404` tidak ditemukan, `409` pesanan tidak dapat diubah karena sudah lunas.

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
| `date` | Tanggal pesanan `YYYY-MM-DD`. Bawaannya hari ini (WIB) |

Respons berupa array objek pesanan. Antrean diurutkan dari nomor terkecil, riwayat dari yang terakhir dibayar.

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
