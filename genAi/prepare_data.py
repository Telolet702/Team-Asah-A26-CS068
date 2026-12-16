"""Ubah data bersih tim DS (transactions/details/products) menjadi
dataset_transaksi_paddock.csv (transaction_id, nama_menu) untuk train.py."""
import pandas as pd

NAMA_KATALOG = {"Tambah Ayam (Mie Ayam)": "Tambah Ayam"}  # samakan dengan KATALOG_HARGA di main.py

t = pd.read_csv("data/transactions_clean.csv")
d = pd.read_csv("data/transaction_details_clean.csv")
p = pd.read_csv("data/products_clean.csv")

df = d.merge(p[["product_id", "product_name"]], on="product_id", how="left")
df = df.merge(t[["transaction_id", "transaction_date", "transaction_time"]], on="transaction_id")
df["nama_menu"] = df["product_name"].str.strip().replace(NAMA_KATALOG)
df = df.dropna(subset=["nama_menu"]).drop_duplicates(["transaction_id", "nama_menu"])
df = df.sort_values(["transaction_date", "transaction_time", "transaction_id"])  # urut kronologis untuk split
df[["transaction_id", "nama_menu"]].to_csv("dataset_transaksi_paddock.csv", index=False)
print(df.transaction_id.nunique(), "transaksi,", df.nama_menu.nunique(), "menu unik")
