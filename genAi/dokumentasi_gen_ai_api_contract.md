# Gen AI & Recommendation Service — Mie Ayam Paddock Blatuk

Layanan microservice berbasis **FastAPI** yang menyediakan dua fitur kecerdasan buatan untuk sistem Point of Sale (POS) **Mie Ayam Paddock Blatuk**:
1. **Rekomendasi Paket Menu (Upselling):** Memprediksi item pendamping berdasarkan isi keranjang belanja menggunakan model *Item-Based Collaborative Filtering* (`.pkl`), lalu merangkai nama paket dan kalimat penawaran kasir secara otomatis menggunakan **Gemini API**.
2. **Asisten Virtual Rekap & Katalog (Chatbot):** Menjawab pertanyaan kasir/pemilik warung seputar daftar harga resmi (24 menu) maupun ringkasan omzet penjualan dengan mekanisme *guardrail* anti-halusinasi.

---

## 📁 Struktur Folder `genAi/`

```text
genAi/
├── models/
│   └── model_rekomendasi.pkl   # Model terlatih Item-Based Collaborative Filtering
├── notebooks/                  # Eksplorasi data transaksi & evaluasi model (Precision@3, Recall@3)
├── .env                        # Variabel lingkungan lokal (TIDAK di-commit ke GitHub)
├── .env.example                # Template konfigurasi environment untuk tim
├── main.py                     # Server utama REST API (FastAPI)
├── requirements.txt            # Daftar pustaka Python yang dibutuhkan
└── README.md                   # Dokumentasi panduan instalasi & kontrak API
```

---

## 🚀 Cara Menjalankan Server di Lokal

### 1. Siapkan Environment & Install Dependencies
Buka terminal di dalam folder `genAi/`, lalu jalankan perintah berikut:

```bash
# (Opsional) Buat dan aktifkan virtual environment
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS / Linux:
source venv/bin/activate

# Install seluruh library yang diperlukan
pip install -r requirements.txt
```

### 2. Konfigurasi API Key Gemini
Salin file `.env.example` menjadi `.env`, lalu isi dengan kunci API dari Google AI Studio:

```env
GEMINI_API_KEY=masukkan_api_key_gemini_anda_disini
```

### 3. Jalankan Server FastAPI
```bash
python -m uvicorn main:app --reload --port 8000
```
* Server berjalan di: `http://127.0.0.1:8000`
* Dokumentasi interaktif (Swagger UI) dapat diakses di: `http://127.0.0.1:8000/docs`

---

## 🔌 Kontrak API untuk Tim Full-Stack (Frontend & Express)

Server sudah mengaktifkan `CORSMiddleware` sehingga dapat langsung dipanggil dari *frontend* maupun *backend* Express melalui HTTP `POST`/`GET`.

### 1. Cek Status Server (`GET /health`)
Digunakan untuk memastikan server FastAPI menyala dan model `.pkl` berhasil dimuat.

**Response (`200 OK`):**
```json
{
  "status": "ok",
  "model_loaded": true,
  "gemini_ready": true
}
```

---

### 2. Rekomendasi Paket Menu (`POST /api/v1/ai/recommend`)
Dipanggil setiap kali kasir menambahkan atau mengubah item di keranjang pesanan.

> **Catatan Penting:** Nama menu di dalam array `items` harus sesuai dengan penulisan pada katalog resmi (contoh: `"Mie Ayam Bakso"`, `"Es Teh"`, `"Ceker"`, `"Keripik Pangsit Isi 5"`).

**Request Body:**
```json
{
  "items": ["Mie Ayam Bakso", "Es Teh"],
  "top_k": 3
}
```

**Response (`200 OK`):**
```json
{
  "status": "success",
  "bundle_name": "Paket Nikmat Pangsit",
  "recommendations": [
    { "menu": "Keripik Pangsit Isi 5", "skor": 0.412 },
    { "menu": "Ceker", "skor": 0.285 },
    { "menu": "Telur", "skor": 0.190 }
  ],
  "pitch": "Kak, mau tambah Keripik Pangsit Isi 5 untuk melengkapi Mie Ayam Bakso dan Es Tehnya biar makin mantap?"
}
```

---

### 3. Chatbot Rekap & Tanya Menu (`POST /api/v1/ai/chat`)
Backend Express atau Frontend mengirimkan pertanyaan pengguna beserta ringkasan data transaksi terbaru (`sales_summary`) dari database. Jika `sales_summary` bernilai `null`, asisten hanya akan menjawab pertanyaan seputar katalog menu dan harga resmi.

**Request Body:**
```json
{
  "message": "Berapa total omzet hari ini dan menu apa yang paling laris?",
  "sales_summary": {
    "total_transaksi": 48,
    "total_omzet_rp": 1420000,
    "menu_terlaris": "Mie Ayam Bakso (22 porsi)"
  }
}
```

**Response (`200 OK`):**
```json
{
  "status": "success",
  "reply": "Total omzet hari ini adalah Rp1.420.000 dari 48 transaksi, dengan menu paling laris yaitu Mie Ayam Bakso sebanyak 22 porsi."
}
```

---

## 🛡️ Penanganan Error (*Graceful Fallback*)
Apabila kuota Gemini API sedang penuh (`503`) atau koneksi terputus, server **tidak akan mengembalikan error 500** yang membuat aplikasi kasir berhenti bekerja:
* Endpoint `/api/v1/ai/recommend` tetap mengembalikan daftar menu rekomendasi murni dari hasil perhitungan model `.pkl` dengan `"status": "fallback"`.
* Endpoint `/api/v1/ai/chat` mengembalikan pesan pemberitahuan ramah dengan `"status": "fallback"`.