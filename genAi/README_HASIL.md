# Hasil Training Ulang Gen AI (Rekomendasi Menu)

Isi paket:
- models/model_rekomendasi.pkl            -> model Item-Based CF (TF-IDF + cosine), 24 menu, siap ditaruh di genAi/models/
- dataset_transaksi_paddock.csv           -> data training (transaction_id, nama_menu), 1760 transaksi, urut kronologis
- data/*.csv                              -> data bersih tim DS (sumber dataset_transaksi_paddock.csv)
- notebooks/training_model_rekomendasi.ipynb -> notebook sudah memakai data DS (USE_DUMMY_DATA=False) dan sudah dijalankan
- train.py, prepare_data.py, requirements-train.txt -> skrip training ulang

Cara latih ulang:
  pip install -r requirements-train.txt
  python prepare_data.py
  python train.py --csv dataset_transaksi_paddock.csv --model tfidf

Evaluasi (split kronologis 80:20, 1408 latih, 348 skenario uji): Precision@3 ~0.133, Recall@3 ~0.399.
Data DS bersifat sintetis, jadi pola pasangan menu belum nyata.
