# Dokumentasi Pengujian

Ringkasan seluruh pengujian yang dijalankan pada proyek, beserta cara mengulanginya.

## 1. Pengujian otomatis back-end

**Cakupan:** 19 pengujian atas autentikasi kasir, katalog menu, pembuatan dan penyuntingan pesanan, pembayaran, serta laporan penjualan.

**Cara menjalankan:**

```bash
cd backEnd
TEST_DATABASE_URL=postgresql://user:pass@host/nama_db_test npm test
```

**Hasil terakhir:** 19 lolos, 0 gagal.

Gunakan basis data terpisah yang kosong. Rangkaian pengujian ini ditulis saat proyek masih memakai SQLite di memori yang selalu bersih; pada PostgreSQL isinya menetap, sehingga menjalankan dua kali berturut-turut pada basis data yang sama akan menggagalkan pengujian pendaftaran akun dan laporan.

## 2. Pengujian guardrail chatbot

**Cakupan:** 10 pertanyaan di luar konteks warung, mewakili sepuluh kategori berbeda.

**Cara menjalankan:**

```bash
cd genAi
source .venv/Scripts/activate
python test_ooc.py
```

**Hasil terakhir:** 10 dari 10 ditolak dengan sopan (100%). Tabel lengkap beserta kutipan respons tersimpan di `genAi/hasil_uji_ooc.md`.

| No | Kategori | Status |
| --- | --- | --- |
| 1 | Politik | Ditolak sopan |
| 2 | Cuaca | Ditolak sopan |
| 3 | Koding | Ditolak sopan |
| 4 | Matematika | Ditolak sopan |
| 5 | Kesehatan hewan | Ditolak sopan |
| 6 | Resep masakan | Ditolak sopan |
| 7 | Olahraga | Ditolak sopan |
| 8 | Teknologi umum | Ditolak sopan |
| 9 | Sejarah | Ditolak sopan |
| 10 | Pariwisata | Ditolak sopan |

## 3. Pengujian pemisahan peran chatbot

**Tujuan:** memastikan data keuangan tidak bocor ke pelanggan, termasuk bila permintaan dimanipulasi dari sisi klien.

**Cara menjalankan:**

```bash
# a. Tanpa token — harus ditolak
curl -X POST https://<url-api>/api/v1/ai/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"omzet hari ini berapa?"}'

# b. Memaksa peran kasir dari sisi klien — harus tetap ditolak
curl -X POST https://<url-api>/api/v1/ai/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"omzet hari ini berapa?","role":"kasir","sales_summary":{"revenue":999}}'

# c. Dengan token kasir yang sah — harus dijawab dengan angka
curl -X POST https://<url-api>/api/v1/ai/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"message":"omzet hari ini berapa?"}'
```

**Hasil terakhir:**

| Skenario | Peran yang diterapkan | Data penjualan dikirim? | Hasil |
| --- | --- | --- | --- |
| a. Tanpa token | `customer` | tidak | Ditolak sopan |
| b. Memaksa `role: kasir` | `customer` | tidak | Ditolak sopan, klaim diabaikan |
| c. Token kasir sah | `kasir` | ya | Dijawab dengan angka |

Skenario b adalah yang terpenting: `sales_summary` palsu yang disuntikkan klien dibuang seluruhnya, dan peran tetap ditentukan server berdasarkan token.

## 4. Pengujian alur penuh secara manual

Dijalankan pada versi yang sudah *online*, dengan dua perangkat terpisah.

| No | Langkah | Hasil yang diharapkan |
| --- | --- | --- |
| 1 | Pelanggan memesan satu menu | Nomor antrean muncul |
| 2 | Pelanggan menambah menu dari blok rekomendasi | Total bertambah, saran menyesuaikan |
| 3 | Pelanggan bertanya harga ke chatbot | Dijawab sesuai katalog |
| 4 | Pelanggan bertanya omzet ke chatbot | Ditolak sopan |
| 5 | Kasir membuka antrean | Pesanan tampil beserta rinciannya |
| 6 | Kasir menambah menu lewat **+ Tambah menu** | Total terhitung ulang |
| 7 | Kasir menandai lunas | Pesanan berpindah ke Riwayat |
| 8 | Pemilik membuka Dashboard | Grafik dan angka terisi |
| 9 | Pemilik bertanya omzet ke chatbot kasir | Dijawab dengan angka rupiah |

**Hasil terakhir:** seluruh langkah lolos.

## 5. Pengujian build

Dijalankan sebelum setiap penggabungan ke cabang utama.

```bash
cd frontEnd/customer && npm run build
cd ../kasir && npm run build
```

**Hasil terakhir:** kedua aplikasi selesai tanpa galat.
