# Catatan Tim — Update Gen AI (branch `genAi/training-deploy`)

> Perubahan di branch ini **hanya di folder `genAi/`**. Folder `backEnd/`, `frontEnd/`, `dataScience/`, dan `docs/` tidak disentuh.

## Apa yang berubah
| File | Keterangan |
|---|---|
| `models/model_rekomendasi.pkl` | Diganti dengan model hasil training memakai data bersih tim DS |
| `train.py`, `prepare_data.py` | Skrip training (menggantikan kebutuhan menjalankan notebook di Colab) |
| `data/*.csv` | Salinan data bersih dari tim DS (`dataScience/data_bersih_mie_ayam_paddock.zip`, branch `ds/backup`) |
| `requirements-train.txt` | Dependensi khusus training (tidak dibutuhkan server) |
| `Dockerfile`, `render.yaml` | Konfigurasi deploy online |
| `main.py` | Hanya 1 baris: CORS bisa diatur lewat env `ALLOWED_ORIGINS` (default tetap `*`) |

## Kontrak API: TIDAK berubah
Endpoint dan format request/response sama seperti `dokumentasi_gen_ai_api_contract.md`. Tim backend/frontend tidak perlu mengubah apa pun, kecuali base URL setelah deploy online.

## Cara training ulang
```bash
cd genAi
pip install -r requirements-train.txt
python prepare_data.py
python train.py --csv dataset_transaksi_paddock.csv --model tfidf
```
Jika tim DS memperbarui data, ganti isi `genAi/data/*.csv` lalu jalankan perintah di atas.

## Hasil & catatan penting
- Data DS **sintetis** (lihat README dataset). Recall@3 ≈ 0,40, setara baseline "menu terlaris", jadi rekomendasi belum menunjukkan pola pasangan menu yang nyata.
- Latih ulang memakai data transaksi kasir asli bila sudah tersedia.
- Satu nama menu disamakan: `Tambah Ayam (Mie Ayam)` (data DS) → `Tambah Ayam` (katalog API). Pastikan backend mengirim nama menu sesuai katalog.

## Deploy online (Render)
1. Render → New → **Web Service** → pilih repo ini dan branch ini.
2. Root Directory: `genAi` | Build: `pip install -r requirements.txt` | Start: `uvicorn main:app --host 0.0.0.0 --port $PORT`
3. Environment: `GEMINI_API_KEY` (wajib, jangan di-commit), `ALLOWED_ORIGINS` (opsional, domain frontend), `PYTHON_VERSION=3.12.7`
4. Health check path: `/health`. Setelah live, cek `/health` dan `/docs`.
5. Paket gratis tertidur setelah ±15 menit idle; buka `/health` dulu sebelum demo.

(`render.yaml` di folder ini bisa dipakai sebagai Blueprint dengan menunjuk path `genAi/render.yaml`.)

## Jangan lupa
- Jangan commit file `.env` / API key.
- Merge ke `main` lewat Pull Request setelah di-review.
