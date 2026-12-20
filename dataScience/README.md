# Data Science — Analisis Transaksi Mie Ayam Paddock

Dokumentasi *learning path* Data Science. Ringkasan temuan dan rekomendasi untuk pemilik warung ada di [README utama](../README.md#temuan-analisis-data).

## Isi folder

| Berkas | Keterangan |
| --- | --- |
| `CAPSTONE_Proyek_Analisis_Data_fix.ipynb` | Notebook analisis lengkap, 85 sel |
| `data_bersih_mie_ayam_paddock.xlsx` | Dataset hasil pembersihan, siap dipakai tim lain |
| `data_bersih_mie_ayam_paddock.zip` | Versi terkompresi dari berkas di atas |
| `mie_ayam_paddock_dummy_csv.zip` | Dataset mentah sebelum pembersihan |

## Pertanyaan bisnis

Analisis disusun untuk menjawab lima pertanyaan:

1. Bagaimana pola transaksi dan total penjualan selama periode pengamatan?
2. Menu apa dengan penjualan tertinggi dan terendah?
3. Produk apa yang sering dipesan bersamaan?
4. Bagaimana perbandingan dine-in dan takeaway?
5. Bagaimana distribusi metode pembayaran?

## Tahapan analisis

Notebook mengikuti alur berikut, masing-masing dengan penjelasan prosesnya:

1. **Data Wrangling** — *gathering* (memuat dataset), *assessing* (mengidentifikasi masalah pada data), *cleaning* (memperbaiki masalah yang ditemukan).
2. **Exploratory Data Analysis** — eksplorasi pola transaksi dan penjualan.
3. **Analisis lanjutan** — univariat dan multivariat.
4. **Visualization & Explanatory Analysis** — satu bagian per pertanyaan bisnis.
5. **Conclusion & Recommendation** — kesimpulan per pertanyaan dan rekomendasi tindakan.
6. **Export** — menyimpan dataset bersih untuk dipakai tim lain.

Pemeriksaan ketepatan data dilakukan pada tahap *assessing* sebelum data dipakai, mencakup nilai hilang, duplikasi, tipe data, dan kewajaran rentang nilai.

## Menjalankan notebook

Buka dengan Jupyter Notebook atau unggah ke Google Colab. Seluruh sel dapat dijalankan berurutan dari atas.

Pustaka yang dipakai: pandas, numpy, matplotlib, seaborn, mlxtend, scikit-learn.

## Keluaran untuk tim lain

`data_bersih_mie_ayam_paddock.xlsx` adalah dataset hasil pembersihan yang dipakai tim Gen AI untuk melatih model rekomendasi. Berkas ini sudah melalui seluruh tahap pembersihan, sehingga dapat langsung dimuat tanpa praproses tambahan.

```python
import pandas as pd
df = pd.read_excel("dataScience/data_bersih_mie_ayam_paddock.xlsx")
```

Penjelasan isi kolom tersedia pada [kamus data](../docs/kamus-data.md).

## Sumber dan keterbatasan data

Dataset merupakan **data dummy** yang disusun menyerupai karakteristik transaksi warung, karena data primer belum tersedia dalam jumlah memadai. Katalog menu dan harga diperoleh langsung dari pemilik.

Konsekuensinya: pola yang muncul mencerminkan asumsi penyusunan dataset, bukan perilaku pembeli sesungguhnya. Seluruh temuan perlu divalidasi ulang dengan data operasional sebelum dijadikan dasar keputusan.
