# Customer – Web MBP (Mie Ayam Paddock Blatuk)

Vite + React + Tailwind + Axios.

## Jalankan
    npm install
    cp .env.example .env     # isi VITE_API_URL
    npm run dev

Selama backend belum siap, aplikasi memakai data menu lokal (`src/data/menu.js`) dari katalog resmi.
Kirim pesanan akan gagal dengan pesan jelas sampai `POST /orders` tersedia.

## Struktur
- `src/lib/cart.js`   logika keranjang (reducer, total, validasi) – fungsi murni
- `src/lib/api.js`    Axios: `getMenus`, `createOrder`
- `src/components/`   MenuCard, CartBar, CartPage
- `src/App.jsx`       halaman menu → keranjang → sukses

## Catatan
Total di frontend hanya tampilan. Server wajib menghitung ulang dari harga di database.
