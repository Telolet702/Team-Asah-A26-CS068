# Training & Deploy — Gen AI Service

## Training model rekomendasi (data dari tim DS)
```bash
cd genAi
pip install -r requirements-train.txt
python prepare_data.py                                                # data/*.csv -> dataset_transaksi_paddock.csv
python train.py --csv dataset_transaksi_paddock.csv --model tfidf     # -> models/model_rekomendasi.pkl
```
- Data di `data/` berasal dari `dataScience/data_bersih_mie_ayam_paddock.zip` (branch `ds/backup`), **sintetis**.
- Hasil terakhir (348 skenario uji): Recall@3 ≈ 0.40, setara baseline "menu terlaris" karena data sintetis tidak punya pola pasangan menu. Latih ulang dengan data kasir asli bila ada.

## Menjalankan lokal
```bash
pip install -r requirements.txt
cp .env.example .env     # isi GEMINI_API_KEY
uvicorn main:app --port 8000
```

## Deploy online (Render)
Lihat `CATATAN_TIM.md` dan `render.yaml` (di folder ini). Isi `GEMINI_API_KEY` di dashboard Render. Cek `https://<service>.onrender.com/health` dan `/docs`.
