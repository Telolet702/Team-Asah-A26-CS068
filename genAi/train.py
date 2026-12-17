"""Training model rekomendasi Mie Ayam Paddock (Item-Based CF).

Contoh:
  python train.py --dummy                         # data sintetis (seperti notebook)
  python train.py --csv dataset_transaksi_paddock.csv   # data asli dari tim DS
CSV wajib punya kolom: transaction_id, nama_menu
"""
import argparse, os, random
import joblib
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfTransformer
from sklearn.metrics.pairwise import cosine_similarity

MENU_MAKANAN = ["Mie Ayam", "Mie Ayam Bakso", "Mie Ayam Tetelan", "Mie Ayam Bakso Tetelan",
                "Bakso Komplit", "Bakso Urat", "Bakso Halus"]
MENU_MINUMAN = ["Air Mineral", "Air Es / Es Batu", "Es Teh", "Teh Panas",
                "Es Jeruk", "Jeruk Panas", "Es Jeruk Nipis", "Jeruk Nipis Panas"]


def dummy_data(n=350, seed=42):
    random.seed(seed); np.random.seed(seed)
    bm = [0.28, 0.25, 0.14, 0.12, 0.08, 0.07, 0.06]
    bn = [0.12, 0.05, 0.42, 0.08, 0.15, 0.04, 0.10, 0.04]
    rows = []
    for i in range(1, n + 1):
        trx = f"TRX-{i:04d}"
        items = list(np.random.choice(MENU_MAKANAN, size=random.choice([1, 1, 1, 2]), replace=False, p=bm))
        if random.random() < 0.85:
            if "Bakso Urat" in items or "Bakso Komplit" in items:
                items.append(np.random.choice(["Es Jeruk Nipis", "Es Jeruk", "Es Teh"], p=[0.45, 0.30, 0.25]))
            else:
                items.append(np.random.choice(MENU_MINUMAN, p=bn))
        if random.random() < 0.60:
            if any("Mie Ayam" in m for m in items):
                items.append(np.random.choice(["Keripik Pangsit Isi 5", "Ceker", "Tambah Ayam", "Telur", "Kerupuk Gantung"],
                                              p=[0.35, 0.25, 0.15, 0.15, 0.10]))
            else:
                items.append(np.random.choice(["Lontong", "Kerupuk Meja", "Tambah Tetelan", "Kacang", "Kerupuk Gantung"],
                                              p=[0.35, 0.25, 0.20, 0.10, 0.10]))
        rows += [{"transaction_id": trx, "nama_menu": str(m)} for m in set(items)]
    return pd.DataFrame(rows)


def load_csv(path):
    df = pd.read_csv(path)
    df.columns = [c.strip().lower() for c in df.columns]
    df["nama_menu"] = df["nama_menu"].astype(str).str.strip()
    return df.dropna(subset=["transaction_id", "nama_menu"]).drop_duplicates(["transaction_id", "nama_menu"])


def basket_matrix(baskets):
    items = sorted({i for b in baskets for i in b})
    idx = {it: k for k, it in enumerate(items)}
    m = np.zeros((len(baskets), len(items)), dtype=int)
    for r, b in enumerate(baskets):
        for it in b:
            m[r, idx[it]] = 1
    return items, m


def train_item_cf(items, matrix, use_tfidf):
    x = matrix.T
    if use_tfidf:
        x = TfidfTransformer(norm="l2", smooth_idf=True).fit_transform(x).toarray()
    sim = cosine_similarity(x)
    return {a: {b: float(sim[i][j]) for j, b in enumerate(items) if i != j and sim[i][j] > 0}
            for i, a in enumerate(items)}


def predict_top_k(model, basket, k=3):
    s = {}
    for it in basket:
        for cand, v in model.get(it, {}).items():
            if cand not in basket:
                s[cand] = s.get(cand, 0.0) + v
    return [m for m, _ in sorted(s.items(), key=lambda t: t[1], reverse=True)[:k]]


def evaluate(model, cases, k=3):
    hits = sum(t in predict_top_k(model, inp, k) for inp, t in cases)
    return round(hits / (len(cases) * k), 4), round(hits / len(cases), 4)


def main():
    ap = argparse.ArgumentParser()
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--dummy", action="store_true")
    g.add_argument("--csv")
    ap.add_argument("--model", choices=["raw", "tfidf"], default="tfidf",
                    help="varian yang disimpan (notebook asli: tfidf)")
    ap.add_argument("--out", default="models/model_rekomendasi.pkl")
    a = ap.parse_args()

    df = dummy_data() if a.dummy else load_csv(a.csv)
    baskets = df.groupby("transaction_id", sort=False)["nama_menu"].apply(list).tolist()
    split = int(len(baskets) * 0.8)            # split kronologis 80:20
    train, test = baskets[:split], baskets[split:]

    rng = random.Random(42)
    cases = []
    for b in test:
        if len(b) >= 2:
            hid = rng.choice(b)
            cases.append(([i for i in b if i != hid], hid))
    print(f"Transaksi: {len(baskets)} | latih: {len(train)} | skenario uji: {len(cases)}")

    items, mat = basket_matrix(train)
    models = {"raw": train_item_cf(items, mat, False), "tfidf": train_item_cf(items, mat, True)}
    for name, m in models.items():
        p, r = evaluate(m, cases) if cases else (0, 0)
        print(f"  CF {name:5s}  Precision@3={p}  Recall@3={r}")

    os.makedirs(os.path.dirname(a.out), exist_ok=True)
    joblib.dump(models[a.model], a.out)
    print(f"Tersimpan ({a.model}) -> {a.out}")
    print("Contoh:", predict_top_k(joblib.load(a.out), ["Mie Ayam Bakso", "Es Teh"]))


if __name__ == "__main__":
    main()
