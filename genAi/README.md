# Gen AI — Layanan AI Mie Ayam Paddock

Dokumentasi *learning path* Gen AI. Untuk gambaran proyek keseluruhan, tabel perbandingan model, dan hasil pengujian guardrail, lihat [README utama](../README.md).

Layanan ini menyediakan dua kemampuan: **rekomendasi menu pendamping** dari model yang dilatih sendiri, dan **chatbot** berbasis Gemini API. Keduanya hanya dipanggil oleh back-end, tidak pernah langsung dari browser.

## Isi folder

| Berkas | Keterangan |
| --- | --- |
| `main.py` | Layanan FastAPI: endpoint rekomendasi, chat, dan health |
| `models/model_rekomendasi.pkl` | Model produksi (Item-Based CF + TF-IDF), 8 KB |
| `notebooks/training_model_rekomendasi.ipynb` | Pelatihan, evaluasi, dan perbandingan 4 konfigurasi model |
| `prepare_data.py` | Praproses dataset mentah menjadi keranjang per nota |
| `train.py` | Pelatihan ulang model dari data hasil praproses |
| `test_ooc.py` | Pengujian guardrail 10 pertanyaan di luar konteks |
| `hasil_uji_ooc.md` | Hasil pengujian guardrail terakhir |
| `data/` | Dataset hasil pembersihan dari tim Data Science |
| `dokumentasi_gen_ai_api_contract.md` | Kontrak API yang disepakati dengan tim Full-Stack |

## Menjalankan

```bash
python -m venv .venv
source .venv/Scripts/activate     # Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env              # isi GEMINI_API_KEY
uvicorn main:app --port 8080 --reload
```

Verifikasi: `http://localhost:8080/health` menampilkan `model_loaded: true` dan `gemini_ready: true`.

Dokumentasi endpoint yang dapat dicoba langsung tersedia di `http://localhost:8080/docs` (Swagger bawaan FastAPI).

## Endpoint

| Method | Path | Keterangan |
| --- | --- | --- |
| `GET` | `/health` | Status layanan, model, dan kesiapan Gemini |
| `POST` | `/api/v1/ai/recommend` | Rekomendasi menu pendamping dari isi keranjang |
| `POST` | `/api/v1/ai/chat` | Tanya jawab, perilaku berbeda menurut `role` |

### Pemisahan peran

`role` dikirim oleh back-end berdasarkan token kasir, **bukan** oleh browser. Layanan ini menyiapkan dua *system instruction* berbeda:

| `role` | Data yang diterima | Boleh dijawab | Ditolak |
| --- | --- | --- | --- |
| `customer` | `popular_menus` (nama menu saja) | menu, harga, menu terlaris, perkiraan waktu saji, cara pesan | omzet, jumlah transaksi, laporan, keuntungan |
| `kasir` | `sales_summary` lengkap | semua di atas ditambah rekap penjualan | pertanyaan di luar konteks warung |

Nilai bawaan `role` adalah `customer`. Bila back-end tidak mengirim `role`, layanan memperlakukannya sebagai pelanggan — gagal ke arah yang lebih aman.

## Melatih ulang model

```bash
source .venv/Scripts/activate
python prepare_data.py
python train.py
```

Atau jalankan `notebooks/training_model_rekomendasi.ipynb` untuk sekaligus melihat evaluasi dan perbandingan antar konfigurasi. Notebook menyimpan model terpilih ke `models/model_rekomendasi.pkl`.

## Menguji guardrail

```bash
python test_ooc.py
```

Mengirim 10 pertanyaan di luar konteks, menilai apakah ditolak dengan sopan, lalu menulis tabel hasil ke `hasil_uji_ooc.md`. Ubah `API_URL` di baris atas berkas bila alamat back-end berubah.

## Catatan model

Model produksi adalah **Item-Based CF dengan pembobotan TF-IDF**, terpilih karena unggul pada Precision@3 dan Recall@3 dibanding tiga konfigurasi lain. Tabel perbandingan lengkap ada di [README utama](../README.md#model-rekomendasi-menu).

Keterbatasan utama: karena bekerja dari ko-okurensi, saran yang muncul kerap berupa varian mie ayam lain alih-alih pelengkap seperti kerupuk atau minuman. Penyaringan berdasarkan kategori menu menjadi perbaikan berikutnya.
