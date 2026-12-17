"""Ubah data bersih tim DS (transactions/details/products) menjadi
dataset_transaksi_paddock.csv (transaction_id, nama_menu) untuk train.py.

Data terbaru DS memakai transactions_clean_backend.csv (kolom transaction_timestamp, UTC).
"""
import pandas as pd

# Cadangan jika data lama masih memakai nama menu versi sebelumnya
NAMA_KATALOG = {"Tambah Ayam (Mie Ayam)": "Tambah Ayam"}  # samakan dengan KATALOG_HARGA di main.py

t = pd.read_csv("data/transactions_clean_backend.csv")
d = pd.read_csv("data/transaction_details_clean.csv")
p = pd.read_csv("data/products_clean.csv")

df = d.merge(p[["product_id", "product_name"]], on="product_id", how="left")
df = df.merge(t[["transaction_id", "transaction_timestamp"]], on="transaction_id")
df["nama_menu"] = df["product_name"].str.strip().replace(NAMA_KATALOG)
df = df.dropna(subset=["nama_menu"]).drop_duplicates(["transaction_id", "nama_menu"])
# urut kronologis berdasarkan waktu transaksi (ID tidak selalu urut waktu) untuk split latih/uji
df = df.sort_values(["transaction_timestamp", "transaction_id"])
df[["transaction_id", "nama_menu"]].to_csv("dataset_transaksi_paddock.csv", index=False)
print(df.transaction_id.nunique(), "transaksi,", df.nama_menu.nunique(), "menu unik")
