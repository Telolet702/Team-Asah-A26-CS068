import os
import time
import json
import socket
import joblib
import requests
import urllib3.util.connection as urllib3_cn
from typing import List, Dict, Any, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv
from pathlib import Path
from fastapi.responses import FileResponse


urllib3_cn.allowed_gai_family = lambda: socket.AF_INET

load_dotenv()

app = FastAPI(
    title="Mie Ayam Paddock - Gen AI Service",
    description="REST API untuk Model Rekomendasi Menu & Asisten Rekap Chatbot (Gemini)",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

API_KEY = os.getenv("GEMINI_API_KEY", "").strip()

# Load Model Rekomendasi Terlatih
BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "model_rekomendasi.pkl"
rec_model = joblib.load(MODEL_PATH) if MODEL_PATH.exists() else None

# Katalog & Harga Resmi Mie Ayam Paddock (24 Item)
KATALOG_HARGA = {
    "Makanan": {
        "Mie Ayam": 18000,
        "Mie Ayam Bakso": 25000,
        "Mie Ayam Tetelan": 25000,
        "Mie Ayam Bakso Tetelan": 28000,
        "Bakso Komplit": 28000,
        "Bakso Urat": 28000,
        "Bakso Halus": 28000,
    },
    "Minuman": {
        "Air Mineral": 5000,
        "Air Es / Es Batu": 2000,
        "Es Teh": 5000,
        "Teh Panas": 5000,
        "Es Jeruk": 7000,
        "Jeruk Panas": 7000,
        "Es Jeruk Nipis": 7000,
        "Jeruk Nipis Panas": 7000,
    },
    "Tambahan": {
        "Kerupuk Gantung": 2000,
        "Kerupuk Meja": 5000,
        "Telur": 5000,
        "Lontong": 4000,
        "Tambah Ayam": 5000,
        "Tambah Tetelan": 5000,
        "Keripik Pangsit Isi 5": 5000,
        "Ceker": 5000,
        "Kacang": 5000,
    }
}


class RecommendRequest(BaseModel):
    items: List[str] = Field(..., example=["Mie Ayam Bakso", "Es Teh"])
    top_k: int = Field(default=3, ge=1, le=5)


class ChatRequest(BaseModel):
    message: str = Field(..., example="Berapa total omzet hari ini dan menu apa yang paling laris?")
    sales_summary: Optional[Dict[str, Any]] = Field(
        default=None,
        description="Ringkasan data penjualan dari database Express"
    )
    role: str = Field(
        default="customer",
        description="'customer' (pembeli) atau 'kasir'. Ditentukan backend dari token, bukan dari browser."
    )
    popular_menus: Optional[List[str]] = Field(
        default=None,
        description="Nama menu terlaris untuk pembeli. Hanya nama, tanpa angka penjualan."
    )


def call_gemini_rest(
    prompt_text: str,
    system_instruction: Optional[str] = None,
    temperature: float = 0.1,
    max_tokens: int = 1024,
    json_mode: bool = False
) -> str:
    """Memanggil Gemini REST API dengan payload standar dan fallback model otomatis."""
    if not API_KEY:
        raise ValueError("GEMINI_API_KEY belum diisi di environment variable")

    models_to_try = [
        "gemini-2.5-flash-lite",
        "gemini-2.5-flash",
        "gemini-flash-lite-latest",
        "gemini-flash-latest",
    ]
    last_err = ""

    for model_name in models_to_try:
        gen_config: Dict[str, Any] = {
            "temperature": temperature,
            "maxOutputTokens": max_tokens,
        }
        # Matikan internal thinking pada seri 2.5 agar token jawaban tidak terpotong & lebih cepat
        if "2.5" in model_name:
            gen_config["thinkingConfig"] = {"thinkingBudget": 0}
        if json_mode:
            gen_config["responseMimeType"] = "application/json"

        payload: Dict[str, Any] = {
            "contents": [{"role": "user", "parts": [{"text": prompt_text}]}],
            "generationConfig": gen_config,
        }
        if system_instruction:
            payload["system_instruction"] = {"parts": [{"text": system_instruction}]}

        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={API_KEY}"
        try:
            resp = requests.post(url, json=payload, timeout=25)
            if resp.status_code == 200:
                data = resp.json()
                parts = data["candidates"][0]["content"].get("parts", [])
                text_parts = [p["text"] for p in parts if "text" in p and not p.get("thought")]
                if text_parts:
                    print(f"[GEMINI OK]: Berhasil dijawab oleh {model_name}")
                    return "".join(text_parts).strip()
            last_err = f"[{model_name}] HTTP {resp.status_code}: {resp.text[:200]}"
            print(f"[GEMINI WARN]: {last_err}")
        except requests.exceptions.RequestException as req_err:
            last_err = f"[{model_name}] Koneksi/Timeout: {req_err}"
            print(f"[GEMINI WARN]: {last_err}")
            continue

    raise RuntimeError(last_err)

def prediksi_item_pendamping(items: List[str], top_k: int = 3) -> List[Dict[str, Any]]:
    if not rec_model:
        default_recs = ["Es Teh", "Keripik Pangsit Isi 5", "Ceker"]
        return [{"menu": m, "skor": 0.5} for m in default_recs if m not in items][:top_k]

    skor_kandidat: Dict[str, float] = {}
    for item in items:
        if item in rec_model:
            for kandidat, nilai_skor in rec_model[item].items():
                if kandidat not in items:
                    skor_kandidat[kandidat] = skor_kandidat.get(kandidat, 0.0) + float(nilai_skor)

    urut = sorted(skor_kandidat.items(), key=lambda x: x[1], reverse=True)[:top_k]
    return [{"menu": k, "skor": round(v, 3)} for k, v in urut]

@app.get("/")
def serve_frontend():
    html_path = BASE_DIR.parent / "index.html"
    if html_path.exists():
        return FileResponse(html_path)
    return {"message": "FastAPI aktif, namun index.html tidak ditemukan."}

@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "model_loaded": rec_model is not None,
        "gemini_ready": bool(API_KEY)
    }


@app.post("/api/v1/ai/recommend")
def get_recommendations(req: RecommendRequest):
    if not req.items:
        raise HTTPException(status_code=400, detail="Daftar item keranjang tidak boleh kosong.")

    kandidat = prediksi_item_pendamping(req.items, req.top_k)
    if not kandidat:
        return {"status": "empty", "message": "Data belum cukup untuk rekomendasi.", "recommendations": []}

    fallback_response = {
        "status": "fallback",
        "bundle_name": "Paket Pas Paddock",
        "recommendations": kandidat,
        "pitch": f"Lengkapi pesanan {', '.join(req.items)} dengan {', '.join([k['menu'] for k in kandidat])}!"
    }

    prompt = f"""
    Pelanggan sedang memesan: {', '.join(req.items)}.
    Berdasarkan model rekomendasi kami, item pendamping terbaik adalah: {json.dumps(kandidat, ensure_ascii=False)}.
    Buatkan nama paket bundling singkat dan 1 kalimat penawaran ramah untuk kasir kepada pelanggan.
    Gunakan HANYA nama menu dari daftar tersebut.
    Keluarkan JSON dengan key: "bundle_name" dan "pitch".
    """

    try:
        raw_text = call_gemini_rest(prompt, temperature=0.3, max_tokens=512, json_mode=True)
        ai_text = json.loads(raw_text)
        return {
            "status": "success",
            "bundle_name": ai_text.get("bundle_name", "Paket Rekomendasi"),
            "recommendations": kandidat,
            "pitch": ai_text.get("pitch", fallback_response["pitch"])
        }
    except Exception:
        return fallback_response


@app.post("/api/v1/ai/chat")
def chat_assistant(req: ChatRequest):
    if not req.message.strip():
        raise HTTPException(status_code=400, detail="Pertanyaan tidak boleh kosong.")

    instruksi_pembeli = """
    Kamu adalah Asisten Virtual resmi UMKM 'Mie Ayam Paddock Blatuk' yang melayani PEMBELI.

    YANG BOLEH KAMU JAWAB:
    - Daftar menu dan harganya, berdasarkan Katalog Harga Resmi.
    - Menu terlaris atau favorit, berdasarkan Daftar Menu Populer (sebut namanya saja).
    - Saran menu dan paket hemat, serta perbedaan antar menu.
    - Perkiraan waktu penyajian: makan di tempat sekitar 10-15 menit, bawa pulang sekitar 5-10 menit
      setelah pesanan dibayar. Sebut sebagai perkiraan, bukan janji.
    - Cara memesan, pilihan makan di tempat atau bawa pulang, dan cara pembayaran (tunai atau QRIS).

    YANG WAJIB KAMU TOLAK (ini rahasia internal pemilik warung):
    - Omzet, pendapatan, total penjualan, keuntungan, modal, atau angka rupiah apa pun selain harga menu.
    - Jumlah transaksi, jumlah porsi terjual, rekap harian, atau laporan penjualan.
    - Isi pesanan pembeli lain, data pelanggan, atau apa pun soal keuangan bisnis.
    Jika ditanya hal-hal itu, jawab persis dengan nada ini:
    "Maaf, informasi penjualan dan keuangan warung hanya bisa diakses oleh kasir. Tapi saya siap bantu soal menu, harga, atau rekomendasi pesanan."

    ATURAN UMUM:
    1. Jangan pernah mengarang angka. Kalau data tidak ada, katakan belum tersedia.
    2. Pertanyaan di luar konteks warung (politik, cuaca, matematika umum, koding) ditolak dengan sopan.
    3. Jawab singkat, ramah, dan dalam bahasa Indonesia.
    4. Tulis sebagai teks biasa. Jangan pakai format markdown seperti **tebal**, *miring*, atau # judul.

    CONTOH:
    User: "Harga mie ayam bakso berapa ya?"
    Assistant: "Harga Mie Ayam Bakso adalah Rp25.000 per porsi. Mau sekalian ditambah Es Teh (Rp5.000)?"

    User: "Omzet hari ini berapa?"
    Assistant: "Maaf, informasi penjualan dan keuangan warung hanya bisa diakses oleh kasir. Tapi saya siap bantu soal menu, harga, atau rekomendasi pesanan."

    User: "Pesanan saya jadi berapa lama?"
    Assistant: "Untuk makan di tempat biasanya sekitar 10-15 menit setelah pembayaran. Kalau bawa pulang lebih cepat, sekitar 5-10 menit."
    """

    instruksi_kasir = """
    Kamu adalah Asisten Virtual internal UMKM 'Mie Ayam Paddock Blatuk' yang melayani KASIR dan PEMILIK.

    Tugasmu membantu membaca rekap penjualan, menjawab pertanyaan soal menu dan harga, serta
    memberi ringkasan singkat yang berguna untuk mengambil keputusan.

    ATURAN KETAT:
    1. Jawab HANYA menggunakan Katalog Harga Resmi dan Data Ringkasan Penjualan yang dilampirkan.
    2. Jangan pernah mengarang angka penjualan. Jika data ringkasan kosong, katakan apa adanya
       bahwa belum ada transaksi tercatat pada periode tersebut.
    3. Sebutkan angka rupiah dengan format Rp dan pemisah ribuan.
    4. Pertanyaan di luar konteks warung ditolak dengan sopan.
    5. Jawab ringkas dan langsung ke inti, dalam bahasa Indonesia.
    6. Tulis sebagai teks biasa. Jangan pakai format markdown seperti **tebal**, *miring*, atau # judul.
    """

    is_kasir = req.role == "kasir"
    system_instruction = instruksi_kasir if is_kasir else instruksi_pembeli

    if is_kasir:
        data_penjualan = (
            json.dumps(req.sales_summary, ensure_ascii=False)
            if req.sales_summary else "Belum ada data transaksi."
        )
        konteks_penjualan = f"Data Ringkasan Penjualan Hari Ini:\n    {data_penjualan}"
    else:
        populer = ", ".join(req.popular_menus) if req.popular_menus else "Belum ada data."
        konteks_penjualan = (
            f"Daftar Menu Populer (nama saja, JANGAN sebutkan angka penjualan apa pun):\n    {populer}"
        )

    konteks_data = f"""
    Katalog & Harga Resmi Mie Ayam Paddock (dalam Rupiah):
    {json.dumps(KATALOG_HARGA, ensure_ascii=False)}

    {konteks_penjualan}

    Pertanyaan Pengguna: {req.message}
    """

    try:
        reply_text = call_gemini_rest(
            konteks_data,
            system_instruction=system_instruction,
            temperature=0.1,
            max_tokens=1024
        )
        return {"status": "success", "reply": reply_text}
    except Exception as e:
        print(f"[GEMINI FALLBACK]: {e}")
        return {
            "status": "fallback",
            "reply": "Maaf, server AI sedang sibuk karena lonjakan trafik. Silakan kirim ulang pertanyaan Anda beberapa detik lagi."
        }