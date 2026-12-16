# Web MBP – Mie Ayam Paddock Blatuk

Satu repo, dua tampilan terpisah (masing-masing aplikasi Vite sendiri):

    web-MBP/
    ├── customer/   Tampilan customer: menu, keranjang, antrean (sudah ada)
    └── admin/      Tampilan admin/kasir: antrean, bayar, riwayat (belum dibuat)

## Menjalankan
    cd customer
    npm install
    cp .env.example .env
    npm run dev

## Catatan
- Admin belum punya desain; folder `admin/` masih kosong (hanya `.gitkeep`).
- Kedua tampilan memakai backend dan kontrak API yang sama (`/api/v1/...`).
- Jika ada kode yang dipakai bersama (format rupiah, klien API), nanti bisa dipindah ke folder `shared/`.
