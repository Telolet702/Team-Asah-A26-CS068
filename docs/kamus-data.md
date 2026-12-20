# Kamus Data — Dataset Transaksi Mie Ayam Paddock

Penjelasan isi `dataScience/data_bersih_mie_ayam_paddock.xlsx`, dataset hasil pembersihan yang dipakai tim Gen AI untuk melatih model rekomendasi dan tim Full-Stack sebagai acuan skema basis data.

Periode data: 1–30 November 2026. Status data: **dummy**, disusun menyerupai karakteristik transaksi warung karena data primer belum memadai. Katalog menu dan harga merupakan data primer dari pemilik.

Berkas terdiri atas lima sheet yang saling terhubung melalui `transaction_id` dan `product_id`.

## Sheet `Products` — 24 baris

Katalog menu beserta harga. Menjadi acuan tabel `menus` pada basis data aplikasi.

| Kolom | Tipe | Keterangan | Contoh |
| --- | --- | --- | --- |
| `product_id` | teks | Kunci utama, format `P` + 3 digit | `P001` |
| `product_name` | teks | Nama menu sebagaimana tampil di aplikasi | `Mie Ayam` |
| `category` | teks | `Makanan`, `Minuman`, atau `Tambahan` | `Makanan` |
| `unit_price` | bilangan bulat | Harga satuan dalam Rupiah | `18000` |

## Sheet `Transactions Backend` — 1.760 baris

Satu baris per nota, dalam bentuk yang paling mendekati struktur basis data aplikasi.

| Kolom | Tipe | Keterangan | Contoh |
| --- | --- | --- | --- |
| `transaction_id` | teks | Kunci utama, format `TRX` + 6 digit | `TRX010001` |
| `transaction_timestamp` | teks (ISO 8601, UTC) | Waktu transaksi dengan akhiran `Z` | `2026-11-01T03:03:57Z` |
| `order_type` | teks | `dine_in` atau `takeaway` | `dine_in` |
| `customer_name` | teks | Nama pemesan atau nomor meja | `Gita` |
| `total_amount` | bilangan bulat | Total nota dalam Rupiah | `65000` |
| `queue_number` | bilangan bulat | Nomor antrean, dihitung ulang tiap hari | `1` |
| `status` | teks | Status akhir transaksi | `paid` |

## Sheet `Transactions Analisis` — 1.760 baris

Isi sama dengan sheet sebelumnya, ditambah dua kolom turunan untuk mempermudah analisis per hari dan per jam.

| Kolom tambahan | Tipe | Keterangan | Contoh |
| --- | --- | --- | --- |
| `tanggal_wita` | teks (`YYYY-MM-DD`) | Tanggal setelah dikonversi ke zona WITA | `2026-11-01` |
| `jam_wita` | teks (`HH:MM:SS`) | Jam setelah dikonversi ke zona WITA | `11:03:57` |

Gunakan sheet ini untuk analisis berbasis waktu lokal. `transaction_timestamp` tersimpan dalam UTC, sehingga pengelompokan langsung berdasarkan kolom itu akan menggeser hasil sebanyak delapan jam.

## Sheet `Transaction Details` — 7.852 baris

Rincian item per nota. Satu baris mewakili satu jenis menu dalam satu transaksi.

| Kolom | Tipe | Keterangan | Contoh |
| --- | --- | --- | --- |
| `detail_id` | teks | Kunci utama, format `DET` + 6 digit | `DET000001` |
| `transaction_id` | teks | Kunci asing ke sheet `Transactions` | `TRX010001` |
| `product_id` | teks | Kunci asing ke sheet `Products` | `P006` |
| `quantity` | bilangan bulat | Jumlah porsi | `1` |
| `unit_price` | bilangan bulat | Harga satuan **saat transaksi terjadi** | `28000` |
| `subtotal` | bilangan bulat | `quantity × unit_price` | `28000` |

`unit_price` sengaja disimpan ulang di sini, tidak diambil dari sheet `Products`, agar perubahan harga di kemudian hari tidak mengubah nilai transaksi lama.

## Sheet `Payments` — 1.760 baris

Satu baris per nota. Dipisah dari tabel transaksi agar siap bila nanti satu nota dibayar dengan lebih dari satu metode.

| Kolom | Tipe | Keterangan | Contoh |
| --- | --- | --- | --- |
| `payment_id` | teks | Kunci utama, format `PAY` + 6 digit | `PAY000001` |
| `transaction_id` | teks | Kunci asing ke sheet `Transactions` | `TRX010001` |
| `payment_method` | teks | `Cash` atau `QRIS` | `Cash` |
| `payment_amount` | bilangan bulat | Nominal yang dibayarkan | `65000` |

## Cara memuat

```python
import pandas as pd

berkas = "dataScience/data_bersih_mie_ayam_paddock.xlsx"
produk      = pd.read_excel(berkas, sheet_name="Products")
transaksi   = pd.read_excel(berkas, sheet_name="Transactions Analisis")
detail      = pd.read_excel(berkas, sheet_name="Transaction Details")
pembayaran  = pd.read_excel(berkas, sheet_name="Payments")

# Contoh: total penjualan per menu
laris = (detail.merge(produk, on="product_id")
               .groupby("product_name")["subtotal"].sum()
               .sort_values(ascending=False))
```

## Hal yang perlu diperhatikan

- Seluruh nilai uang berupa bilangan bulat Rupiah, tanpa desimal dan tanpa pemisah ribuan.
- `transaction_timestamp` berzona UTC. Untuk analisis waktu lokal, gunakan `tanggal_wita` dan `jam_wita` pada sheet `Transactions Analisis`.
- Seluruh transaksi pada dataset berstatus `paid`. Transaksi batal atau tertunda tidak disertakan.
- Angka baris di atas belum termasuk baris header.
