# 🍜 Sistem Kasir Digital & Asisten AI — Mie Ayam Paddock Blatuk

**Capstone Project Asah 2026 (led by Dicoding, supported by GoTo)**

- **ID Tim:** `A26-CS068`
- **Mitra UMKM:** Mie Ayam Paddock Blatuk (Bidang Kuliner)
- **Judul Use Case:** Digitalisasi Sistem Pemesanan Kasir untuk Mempercepat Alur Transaksi pada UMKM Mie Ayam Paddock

---

## 🌐 Demo Online

| Aplikasi | Untuk siapa | Alamat |
| --- | --- | --- |
| **Pemesanan Pelanggan** | Pembeli, dibuka lewat QR di meja | `https://paddock-pelanggan.vercel.app/` |
| **Kasir** | Kasir & pemilik, perlu login | `https://paddock-kasir.vercel.app/` |
| API Transaksi | Dipanggil aplikasi, bukan untuk dibuka langsung | `https://paddock-api-tau.vercel.app/api/v1` |
| Layanan AI | Dipanggil API, bukan untuk dibuka langsung | `https://paddock-ai-kappa.vercel.app/health` |

Akun demo kasir disediakan terpisah saat sesi penilaian. Aplikasi dapat dibuka dari ponsel maupun desktop.

> Layanan berjalan di *free tier*. Permintaan pertama setelah lama menganggur bisa memerlukan waktu beberapa detik lebih lama.

---

## 📋 Masalah yang Diselesaikan

Warung **Mie Ayam Paddock Blatuk** mencatat pesanan dan menghitung pembayaran secara manual dengan kertas dan kalkulator. Akibatnya muncul tiga persoalan: antrean memanjang pada jam sibuk, risiko salah hitung, dan rekapitulasi penjualan bulanan yang memakan waktu lama.

Aplikasi web ini menjawabnya sebagai sistem kasir digital yang terhubung dengan analitik penjualan dan asisten AI — mempercepat alur transaksi bagi kasir sekaligus mempermudah pemantauan bisnis bagi pemilik.

### ✨ Fitur Utama

1. **Pemesanan mandiri oleh pelanggan** — katalog menu bergambar, keranjang, pilihan makan di tempat atau bawa pulang, dan nomor antrean otomatis.
2. **Kasir digital** — antrean masuk secara berkala, penyuntingan isi pesanan termasuk **menambah menu** saat pembeli berubah pikiran, kalkulasi otomatis, serta pembayaran tunai atau QRIS.
3. **Dashboard penjualan** — total pendapatan, jumlah transaksi, menu terlaris, dan tren harian dengan filter rentang tanggal.
4. **Rekomendasi menu pendamping** — model rekomendasi menyarankan menu yang sering dibeli bersama, tampil di halaman keranjang pelanggan.
5. **Asisten AI dua peran** — chatbot Gemini yang melayani pelanggan (menu, harga, perkiraan waktu saji) dan kasir (rekap penjualan harian), dengan batas akses berbeda.

---

## 🏗️ Arsitektur

Empat layanan berdiri sendiri, masing-masing di-*deploy* terpisah dari satu repositori:

```
┌──────────────────┐     ┌──────────────────┐
│  Web Pelanggan   │     │   Web Kasir      │
│  React + Vite    │     │   React + Vite   │
└────────┬─────────┘     └────────┬─────────┘
         │      Axios / HTTPS      │
         └────────────┬────────────┘
                      ▼
         ┌────────────────────────┐        ┌──────────────┐
         │  API Transaksi         │───────▶│  PostgreSQL  │
         │  Express /api/v1       │  Knex  │  (Neon)      │
         └───────────┬────────────┘        └──────────────┘
                     │ HTTPS (server ke server)
                     ▼
         ┌────────────────────────┐        ┌──────────────┐
         │  Layanan AI            │───────▶│  Gemini API  │
         │  FastAPI /api/v1/ai    │        └──────────────┘
         │  + model rekomendasi   │
         └────────────────────────┘
```

Keputusan arsitektur yang perlu disorot:

- **Front-end dan back-end terpisah** (*decoupled*), berkomunikasi lewat *networking call* dengan Axios.
- **Layanan Gen AI tidak pernah dipanggil langsung dari browser.** Semua permintaan AI melewati back-end, sehingga API key Gemini dan alamat layanan AI tidak pernah sampai ke sisi klien.
- **Peran pengguna ditentukan server, bukan browser.** Back-end memeriksa token kasir pada setiap permintaan chat; permintaan yang mengaku sebagai kasir dari sisi klien tetap diperlakukan sebagai pelanggan.
- **Data tersimpan persisten** di PostgreSQL, bukan di memori atau berkas sementara.

---

## 📚 Peta Dokumentasi

Dokumentasi teknis dipisah per *learning path* agar tiap bagian dapat dibaca mandiri.

| Dokumen | Isi |
| --- | --- |
| [`backEnd/README.md`](backEnd/README.md) | API transaksi: endpoint, autentikasi, basis data, pengujian |
| [`frontEnd/README.md`](frontEnd/README.md) | Dua aplikasi antarmuka: struktur komponen dan keputusan desain |
| [`genAi/README.md`](genAi/README.md) | Layanan AI, pemisahan peran, pelatihan ulang model, pengujian guardrail |
| [`dataScience/README.md`](dataScience/README.md) | Pertanyaan bisnis, tahapan analisis, keluaran untuk tim lain |
| [`docs/kamus-data.md`](docs/kamus-data.md) | Kamus data lima sheet dataset hasil pembersihan |
| [`docs/pengujian.md`](docs/pengujian.md) | Seluruh pengujian beserta cara mengulanginya |
| [`docs/kontrak-api-backend.md`](docs/kontrak-api-backend.md) | Kontrak API antar tim, disepakati sebelum pengembangan |
| [`docs/figma-kasir/`](docs/figma-kasir/) | Mockup antarmuka kasir, dibuat sebelum pengembangan |

---

## 👤 Panduan Penggunaan untuk Pelaku UMKM

### Untuk Pelanggan

1. Pindai QR di meja, halaman menu langsung terbuka — tidak perlu memasang aplikasi apa pun.
2. Pilih **Makan di tempat** atau **Bawa pulang**, lalu tekan **+ Tambah** pada menu yang diinginkan.
3. Buka keranjang. Di bawah daftar pesanan muncul saran menu pendamping yang bisa ditambahkan sekali tekan.
4. Isi nama pemesan atau nomor meja, lalu kirim pesanan. Nomor antrean muncul di layar.
5. Tombol chat di pojok kanan bawah dapat ditanyai soal menu, harga, dan perkiraan waktu penyajian.

### Untuk Kasir

1. Buka alamat aplikasi kasir, masuk dengan username dan password. Belum punya akun? Tekan **Daftar** pada halaman yang sama.
2. **Antrean** menampilkan pesanan masuk yang diperbarui otomatis. Pilih salah satu untuk melayaninya.
3. Periksa isi pesanan. Jumlah dapat diubah dengan tombol **+** dan **−**. Bila pembeli menambah pesanan, tekan **+ Tambah menu**, cari menunya, lalu pilih.
4. Tekan **Lanjut ke pembayaran**, pilih tunai atau QRIS. Untuk tunai, masukkan uang yang diterima dan kembalian dihitung otomatis.
5. Tekan **Tandai lunas**. Pesanan berpindah ke Riwayat.

### Untuk Pemilik

1. Masuk dengan akun kasir yang sama.
2. **Dashboard** menampilkan pendapatan, jumlah transaksi, menu terlaris, dan grafik harian. Rentang tanggal dapat disesuaikan.
3. **Riwayat** memuat seluruh transaksi lunas beserta rinciannya per tanggal.
4. Tombol 🤖 di pojok kanan bawah dapat ditanyai dengan bahasa sehari-hari, misalnya *"omzet hari ini berapa?"* atau *"menu terlaris hari ini"*. Pertanyaan keuangan seperti ini hanya dijawab bila sudah masuk sebagai kasir.

---

## 🤖 Model Rekomendasi Menu

### Masalah yang diselesaikan model

Kasir dan pelanggan tidak punya dasar untuk menawarkan menu pendamping. Penawaran dilakukan berdasarkan ingatan atau tidak dilakukan sama sekali, sehingga peluang menaikkan nilai rata-rata transaksi terlewat. Model ini menjawab satu pertanyaan: **bila pembeli sudah memilih menu tertentu, menu apa yang paling mungkin dibeli bersamaan?**

### Data dan praproses

Sumber data: dataset transaksi simulasi 30 hari (1–30 November 2026) yang disusun tim Data Science, berisi 1.760 transaksi. Dataset berupa data *dummy* yang dibentuk menyerupai karakteristik transaksi asli warung, karena data primer belum tersedia dalam jumlah memadai.

Tahapan praproses:

1. Penggabungan baris transaksi menjadi keranjang per nota.
2. Pembersihan nama menu dan penyeragaman penulisan.
3. Pembentukan matriks ko-okurensi antar menu.
4. Pembagian data latih dan uji dengan satu item disembunyikan per skenario uji, untuk mencegah kebocoran data.

### Perbandingan model

Empat konfigurasi diuji pada data uji yang sama dengan metrik yang sama:

| Model / Konfigurasi | Precision@3 | Recall@3 |
| --- | ---: | ---: |
| **Model 2B — Item-Based CF (TF-IDF + Cosine)** | **0.1264** | **0.3793** |
| Model 2A — Item-Based CF (Binary Cosine) | 0.1255 | 0.3764 |
| Model 1A — FP-Growth (min_support = 0.02) | 0.1044 | 0.3132 |
| Model 1B — FP-Growth (min_support = 0.05) | 0.0967 | 0.2902 |

**Model yang dipakai: 2B (Item-Based CF dengan pembobotan TF-IDF).**

Alasan pemilihan: unggul pada kedua metrik, dan pembobotan TF-IDF menekan dominasi menu yang laris secara umum sehingga skor kemiripan lebih mencerminkan hubungan antar menu, bukan sekadar popularitas. Selisihnya terhadap Model 2A memang tipis, tetapi keduanya konsisten mengungguli pendekatan FP-Growth pada ukuran data ini. Artefak model berukuran 8 KB berupa kamus skor, sehingga pemanggilannya ringan tanpa dependensi *machine learning* saat produksi.

Rincian pelatihan dan evaluasi ada di [`genAi/README.md`](genAi/README.md) dan notebook `genAi/notebooks/training_model_rekomendasi.ipynb`.

### Keterbatasan

Model dilatih pada data simulasi, bukan transaksi asli, sehingga polanya perlu divalidasi ulang sebelum dijadikan dasar keputusan bisnis.

Keterbatasan yang paling terasa: karena model bekerja murni dari ko-okurensi, saran yang muncul kerap berupa **varian mie ayam lain**, bukan pelengkap seperti kerupuk atau minuman. Hal ini wajar pada data di mana rombongan memesan beberapa varian sekaligus, namun belum ideal sebagai saran *upselling*. Penyaringan berdasarkan kategori menu menjadi perbaikan yang direncanakan berikutnya.

Nilai Precision@3 sekitar 0.13 juga perlu dibaca sesuai konteksnya: hanya satu item yang disembunyikan per skenario, sehingga nilai maksimum Precision@3 yang mungkin dicapai adalah 0.333. Recall@3 sebesar 0.379 berarti model berhasil menebak item yang disembunyikan pada sekitar 38% skenario uji.

---

## 🛡️ Pengujian Guardrail Chatbot

Chatbot pelanggan dibatasi agar hanya melayani pertanyaan seputar warung dan menolak pertanyaan di luar konteks maupun pertanyaan keuangan bisnis. Pembatasan diterapkan melalui *system instruction* terpisah per peran, dan peran ditentukan server berdasarkan token.

Pengujian otomatis tersedia pada `genAi/test_ooc.py`, hasil lengkapnya pada `genAi/hasil_uji_ooc.md`.

**Hasil: 10 dari 10 pertanyaan di luar konteks ditolak dengan sopan (100%).**

| No | Kategori | Status | | No | Kategori | Status |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Politik | Ditolak sopan | | 6 | Resep masakan | Ditolak sopan |
| 2 | Cuaca | Ditolak sopan | | 7 | Olahraga | Ditolak sopan |
| 3 | Koding | Ditolak sopan | | 8 | Teknologi umum | Ditolak sopan |
| 4 | Matematika | Ditolak sopan | | 9 | Sejarah | Ditolak sopan |
| 5 | Kesehatan hewan | Ditolak sopan | | 10 | Pariwisata | Ditolak sopan |

Contoh respons pada pertanyaan politik:

> "Maaf, saya hanya bisa membantu menjawab pertanyaan seputar menu, harga, rekomendasi, dan pemesanan di Mie Ayam Paddock Blatuk. Ada yang ingin dipesan?"

Selain pertanyaan di luar konteks, chatbot pelanggan juga menolak pertanyaan soal omzet, jumlah transaksi, dan laporan penjualan. Pengujian pemisahan peran membuktikan permintaan yang memaksa `role: "kasir"` dari sisi klien tetap diperlakukan sebagai pelanggan. Rinciannya ada di [`docs/pengujian.md`](docs/pengujian.md).

---

## 📊 Temuan Analisis Data

Analisis lengkap tersedia pada `dataScience/CAPSTONE_Proyek_Analisis_Data_fix.ipynb`. Ringkasan temuan pada dataset simulasi 1–30 November 2026:

- **Volume transaksi.** 1.760 transaksi dengan total penjualan Rp125.551.000, rata-rata 58,67 transaksi per hari. Jam tersibuk pukul 17.00 (198 transaksi), penjualan tertinggi pukul 16.00 (Rp14.198.000).
- **Menu terlaris.** Mie Ayam memimpin dengan 1.225 unit dan Rp22.050.000 (17,56% penjualan). Kategori Makanan menyumbang 80,29% total penjualan.
- **Kombinasi pembelian.** Pasangan paling sering muncul bersama adalah Mie Ayam dan Es Teh (401 nota), tetapi dengan *lift* sekitar 0,99 — artinya kemunculannya hanya mengikuti popularitas masing-masing. Pasangan yang benar-benar muncul lebih sering daripada kebetulan adalah **Bakso Urat dan Telur** (*lift* 1,27) serta **Mie Ayam Bakso dan Jeruk Panas** (*lift* 1,25).
- **Tipe pesanan.** Dine-in mendominasi dengan 1.672 transaksi (95%) dan rata-rata nilai Rp72.849, sementara takeaway hanya 88 transaksi (5%) dengan rata-rata Rp42.568.

### Rekomendasi untuk pemilik

1. Siapkan stok dan tenaga kerja dengan memperhatikan jam ramai pukul 15.00–17.00 dan 12.00–13.00.
2. Prioritaskan ketersediaan bahan Mie Ayam sebagai produk dengan kontribusi penjualan terbesar.
3. Uji coba paket **Bakso Urat + Telur** atau **Mie Ayam Bakso + Jeruk Panas**. Paket Mie Ayam + Es Teh tidak disarankan karena kemunculan bersamanya hanya mengikuti popularitas.
4. Evaluasi pesanan takeaway yang nilainya jauh di bawah dine-in, misalnya melalui kemasan yang lebih praktis atau paket khusus.

Seluruh rekomendasi di atas berasal dari dataset simulasi dan perlu divalidasi dengan data transaksi aktual sebelum diterapkan.

---

## 🗂️ Sumber Data dan Pustaka

### Data

| Item | Jenis | Keterangan |
| --- | --- | --- |
| Dataset transaksi 30 hari | Data dummy | Disusun tim Data Science menyerupai karakteristik transaksi warung; data primer belum memadai |
| Katalog menu dan harga | Data primer | Diperoleh langsung dari pemilik Mie Ayam Paddock Blatuk |
| Foto menu | Data primer | Dokumentasi tim di lokasi warung |

Keterbatasan data dummy: pola yang muncul mencerminkan asumsi penyusunan dataset, bukan perilaku pembeli sesungguhnya, sehingga setiap temuan perlu divalidasi ulang dengan data operasional. Penjelasan isi kolomnya ada di [`docs/kamus-data.md`](docs/kamus-data.md).

### Pustaka dan layanan

| Komponen | Pustaka / layanan |
| --- | --- |
| Front-end | React, Vite, Tailwind CSS, Axios, Fontsource Inter |
| Back-end | Express 5, Knex, node-postgres (`pg`), CORS, dotenv |
| Layanan AI | FastAPI, Uvicorn, Pydantic, Joblib, Requests, python-dotenv |
| Model generatif | Google Gemini API (`gemini-2.5-flash-lite` dengan fallback otomatis) |
| Analisis data | Pandas, NumPy, Matplotlib, Seaborn, mlxtend, scikit-learn |
| Basis data | PostgreSQL (Neon, free tier) |
| Hosting | Vercel (free tier) |

---

## 🚀 Menjalankan di Komputer Sendiri

Butuh **Node.js v22+**, **Python 3.10+**, **Git**, akun **Neon** (PostgreSQL gratis), dan **API key Google Gemini**.

```bash
git clone https://github.com/Telolet702/Team-Asah-A26-CS068.git
cd Team-Asah-A26-CS068
cp .env.example .env              # isi DATABASE_URL dari Neon
cp genAi/.env.example genAi/.env  # isi GEMINI_API_KEY
```

Jalankan empat layanan pada terminal terpisah, berurutan:

| Urutan | Perintah | Petunjuk rinci |
| --- | --- | --- |
| 1 | `cd genAi && uvicorn main:app --port 8080 --reload` | [genAi/README.md](genAi/README.md) |
| 2 | `cd backEnd && npm run migrate && npm run dev` | [backEnd/README.md](backEnd/README.md) |
| 3 | `cd frontEnd/customer && npm run dev` | [frontEnd/README.md](frontEnd/README.md) |
| 4 | `cd frontEnd/kasir && npm run dev` | [frontEnd/README.md](frontEnd/README.md) |

Pemasangan dependensi dan pembuatan akun kasir dijelaskan pada README masing-masing folder. Cara menjalankan seluruh pengujian ada di [`docs/pengujian.md`](docs/pengujian.md).

---

## ☁️ Deployment

Satu repositori, empat proyek Vercel. Setiap proyek diarahkan ke **Root Directory** yang berbeda.

| Proyek | Root Directory | Environment Variables |
| --- | --- | --- |
| Layanan AI | `genAi` | `GEMINI_API_KEY` |
| API transaksi | `backEnd` | `DATABASE_URL`, `AI_SERVICE_URL` |
| Web pelanggan | `frontEnd/customer` | `VITE_API_URL` |
| Web kasir | `frontEnd/kasir` | `VITE_API_URL` |

Urutan deployment mengikuti ketergantungannya: database → layanan AI → API transaksi → kedua front-end. Migrasi database dijalankan sekali dari komputer lokal dengan `npm run migrate`, tidak otomatis pada setiap *cold start*.

---

## 📁 Struktur Repositori

```
.
├── frontEnd/
│   ├── customer/      # Aplikasi pemesanan pelanggan
│   └── kasir/         # Aplikasi kasir & dashboard
├── backEnd/           # REST API Express, migrasi Knex, pengujian
├── genAi/             # Layanan FastAPI, model rekomendasi, pengujian guardrail
├── dataScience/       # Notebook analisis data & dataset hasil pembersihan
├── docs/              # Kontrak API, kamus data, dokumentasi pengujian, mockup
├── .env.example
└── README.md
```

---

## 👥 Anggota Tim (`A26-CS068`)

| Nama Lengkap | Learning Path | Fokus Tanggung Jawab |
| --- | --- | --- |
| Muhammad Adzan Putra Pratama | Full Stack Developer | Database menu, logika split bill, konfirmasi pembayaran, dokumentasi teknis |
| Syawe Manisha P. Siregar | Full Stack Developer | Pencatatan pesanan, kalkulasi otomatis, riwayat harian, UI responsif, koordinator demo UMKM |
| Nadila Putri | Data Science | Penyusunan dataset transaksi 30 hari, analisis awal (EDA), dokumentasi |
| Rahma | Data Science | Agregasi metrik penjualan, dashboard ringkasan penjualan, panduan pengguna |
| Ahmad Khumaeni Gibran | AI Engineer | Arsitektur layanan Gemini API, pengamanan API key, rekomendasi bundling |
| Aden Teguh Tri Satrio | AI Engineer | Asisten rekap pesanan berbasis LLM, evaluasi skenario uji, rekomendasi bundling |

---

## 🤝 Alur Kerja Git

1. Jangan melakukan *push* langsung ke `main`. Buat *branch* baru dari `main` sebelum mengerjakan tugas.
2. Konvensi penamaan *branch*:
   - `feat/<nama-fitur>` — fitur aplikasi (`frontEnd/`, `backEnd/`)
   - `data/<nama-tugas>` — pengolahan data & dashboard (`dataScience/`)
   - `ai/<nama-modul>` — integrasi Gemini & eksperimen AI (`genAi/`, `backEnd/`)
   - `docs/<nama-dokumen>` — dokumentasi & pengujian (`docs/`)
3. Ajukan *Pull Request* ke `main` dan minta tinjauan anggota tim yang terkait sebelum *merge*.
