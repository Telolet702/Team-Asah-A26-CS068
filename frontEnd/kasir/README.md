# Kasir – Web MBP (Mie Ayam Paddock Blatuk)

Vite + React + Tailwind + Axios, sama dengan `frontEnd/customer`.

## Jalankan

Jalankan back-end lebih dulu (lihat `backEnd/README.md`), lalu:

    npm install
    npm run dev

Buka `http://localhost:5174`, lalu masuk dengan akun kasir. Belum punya akun? Pilih **Daftar** di halaman login. Jika alamat back-end bukan `http://localhost:3000/api/v1`, salin `.env.example` menjadi `.env` dan ubah `VITE_API_URL`.

## Alur

Kasir masuk lebih dulu. Sesi berlaku 12 jam, setelah itu halaman login muncul lagi. Di halaman login kasir juga bisa mendaftar akun baru dan mengganti password.

1. Pesanan dari customer muncul di antrean (diperbarui setiap 5 detik). Di layar lebar pesanan terdepan langsung terbuka; di HP kasir memilih dari daftar antrean.
2. Kasir memeriksa isi pesanan, mengubah jumlah, dan memilih makan di tempat atau bawa pulang.
3. Kasir memilih Tunai/QRIS lalu menandai lunas. Kembalian dihitung otomatis.
4. Pesanan lunas berpindah dari antrean ke riwayat.

## Struktur

- `src/lib/api.js`: semua panggilan ke back-end
- `src/lib/session.js`: sesi login yang tersimpan di browser
- `src/components/LoginPage.jsx`: halaman masuk, daftar akun, dan ganti password
- `src/lib/useQueue.js`: pembaruan antrean berkala
- `src/components/OrderPanel.jsx`: mengatur langkah satu pesanan (`EditStep`, `PayStep`, `DoneStep`)
- `src/components/Screen.jsx`: kerangka layar yang dipakai semua langkah (HP dan desktop)
- `src/components/QueuePage.jsx`: daftar antrean di HP; `QueueStrip.jsx`: bar antrean di layar lebar
- `src/components/HistoryPage.jsx`: riwayat per tanggal
- `src/components/DashboardPage.jsx`: ringkasan penjualan harian (bisa pilih tanggal) atau per bulan; `DailyChart.jsx`: grafik harian untuk mode per bulan

Gambar di `public/img` adalah salinan dari `frontEnd/customer/public/img`. Jika menu berubah, perbarui keduanya.

Warna ada di `tailwind.config.js` dan mengikuti desain Figma halaman pelanggan.
