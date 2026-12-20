# Front-End — Antarmuka Mie Ayam Paddock

Dokumentasi *learning path* Full-Stack bagian antarmuka. Untuk gambaran proyek dan arsitektur keseluruhan, lihat [README utama](../README.md).

Dua aplikasi terpisah dengan pengguna dan kebutuhan berbeda, dibangun dengan tumpukan teknologi yang sama.

| Folder | Pengguna | Port lokal | Catatan |
| --- | --- | --- | --- |
| [`customer/`](customer/) | Pembeli | 5173 | Tanpa login, dibuka lewat QR di meja |
| [`kasir/`](kasir/) | Kasir dan pemilik | 5174 | Wajib login |

Keduanya memakai React, Vite, Tailwind CSS, dan Axios. Keduanya dipisah, bukan disatukan, karena alur dan kebutuhan aksesnya berbeda: aplikasi pelanggan harus ringan dan terbuka, aplikasi kasir memerlukan sesi dan menampilkan data penjualan.

## Menjalankan

Jalankan pada terminal terpisah. Keduanya memerlukan back-end yang sudah menyala.

```bash
cd customer     # atau: cd kasir
npm install
cp .env.example .env
npm run dev
```

Isi `.env`:

```
VITE_API_URL=http://localhost:3000/api/v1
```

Nilai berawalan `VITE_` dibaca saat *build*, bukan saat aplikasi berjalan. Setelah mengubah `.env`, hentikan dan jalankan ulang `npm run dev` — menyegarkan peramban saja tidak cukup.

## Aplikasi pelanggan

Alur: menu → keranjang → pengisian nama → pembayaran → nomor antrean.

| Komponen penting | Fungsi |
| --- | --- |
| `components/MenuCard.jsx` | Kartu menu dengan pengatur jumlah |
| `components/CartPage.jsx` | Keranjang, nama pemesan, total |
| `components/Recommendations.jsx` | Saran menu pendamping dari model rekomendasi |
| `components/ChatWidget.jsx` | Chatbot pelanggan |
| `components/PaymentPage.jsx` | Pemilihan metode pembayaran |
| `lib/cart.js` | *Reducer* keranjang |
| `lib/history.js` | Riwayat pesanan, disimpan di `localStorage` peramban |

Riwayat pesanan sengaja disimpan di peramban, bukan di server, karena pembeli tidak memiliki akun. Konsekuensinya riwayat bersifat per perangkat.

Blok rekomendasi memanggil API setelah jeda 400 milidetik sejak perubahan terakhir, sehingga menekan tombol tambah beberapa kali berturut-turut hanya memicu satu permintaan. Bila panggilan gagal, blok tidak ditampilkan dan alur pemesanan tetap berjalan.

## Aplikasi kasir

Alur: login → antrean → periksa pesanan → pembayaran → selesai.

| Komponen penting | Fungsi |
| --- | --- |
| `components/LoginPage.jsx` | Masuk, daftar akun, dan ganti password |
| `components/QueuePage.jsx` | Daftar antrean |
| `components/OrderPanel.jsx` | Pengatur tahapan satu pesanan |
| `components/EditStep.jsx` | Penyuntingan isi pesanan dan penambahan menu |
| `components/PayStep.jsx` | Pembayaran tunai atau QRIS |
| `components/DashboardPage.jsx` | Ringkasan penjualan dan grafik |
| `components/ChatWidget.jsx` | Chatbot kasir dengan rekap hari ini |
| `lib/session.js` | Penyimpanan token, berlaku lintas tab |
| `lib/useQueue.js` | Pembaruan antrean berkala tiap 5 detik |

Token disimpan di `localStorage` dan disertakan otomatis pada setiap permintaan. Bila server membalas `401` sementara token masih sama, sesi dihapus dan pengguna dikembalikan ke halaman login.

Antrean diperbarui berkala, bukan lewat koneksi langsung, agar tetap sederhana dan tahan terhadap koneksi yang terputus sesaat.

## Deployment

Dua proyek Vercel terpisah dari repositori yang sama, dibedakan melalui **Root Directory**: `frontEnd/customer` dan `frontEnd/kasir`. Keduanya memerlukan variabel `VITE_API_URL`. Setelah mengubah variabel di Vercel, jalankan **Redeploy** agar nilai barunya ikut terbangun.
