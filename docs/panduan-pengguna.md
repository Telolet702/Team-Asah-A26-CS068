# Panduan Pengguna — Kasir Digital Mie Ayam Paddock

Aplikasi ini punya dua halaman:

| Halaman | Dipakai oleh | Fungsi |
| --- | --- | --- |
| **Halaman Pemesanan** | Pelanggan, lewat HP masing-masing | Memilih menu dan mengirim pesanan ke kasir |
| **Halaman Kasir** | Kasir atau pemilik warung | Melayani antrean, menerima pembayaran, melihat riwayat dan dashboard penjualan |

Kedua halaman bisa dibuka di HP maupun laptop lewat browser (Chrome, Safari, atau Edge). Aplikasi perlu internet.

---

## A. Untuk Pelanggan

Gambar layar ada di folder [`figma-customer/`](figma-customer/).

### 1. Pilih menu
![Menu](figma-customer/HP%201%20-%20Menu.svg)

1. Pilih jenis pesanan: **Makan di tempat** atau **Bawa pulang**.
2. Cari menu lewat kotak pencarian, atau tekan kategori (**Makanan**, **Minuman**, **Tambahan**).
3. Tekan **+ Tambah** pada menu yang diinginkan. Tekan **+** atau **−** untuk mengubah jumlah.
4. Setelah selesai memilih, tekan tombol merah **"… item · Rp … — Lihat keranjang"** di bagian bawah.

### 2. Periksa keranjang
![Keranjang](figma-customer/HP%202%20-%20Keranjang.svg)

1. Ubah jumlah dengan **+** atau **−**, atau tekan 🗑 untuk menghapus menu.
2. Isi **Nama pemesan**, misalnya `Budi` atau `Meja 4`, supaya kasir mudah memanggil.
3. Tekan **Lanjutkan pesanan**.

### 3. Pilih cara bayar dan kirim pesanan
![Pembayaran](figma-customer/HP%203%20-%20Pembayaran.svg)

1. Pilih **QRIS** atau **Bayar di kasir**.
2. Tekan **Kirim pesanan**. Selama pesanan dikirim, tombol berubah menjadi *Mengirim...*.

> Pembayaran tetap dilakukan **di kasir**. Makan di tempat: bayar setelah selesai makan. Bawa pulang: bayar saat mengambil pesanan.

### 4. Pantau status pesanan
| Sedang diproses | Lunas |
| --- | --- |
| ![Diproses](figma-customer/HP%204%20-%20Pesanan%20diproses.svg) | ![Lunas](figma-customer/HP%205%20-%20Lunas.svg) |

- Setelah pesanan terkirim, halaman menampilkan **SEDANG DIPROSES** beserta nomor pesanan, misalnya `#PAD-0012`.
- Setelah kasir mencatat pembayaran, halaman **berubah sendiri** menjadi **LUNAS**. Tidak perlu memuat ulang halaman.
- Halaman ini bisa ditunjukkan ke kasir sebagai bukti pembayaran.

### 5. Riwayat pembelian
![Riwayat](figma-customer/HP%206%20-%20Riwayat.svg)

Tekan **Riwayat** di menu bawah untuk melihat pesanan sebelumnya. Riwayat tersimpan **di HP yang dipakai memesan**, jadi tidak muncul di HP lain.

### 6. Asisten (tombol 🤖)
![Asisten](figma-customer/HP%207%20-%20Asisten.svg)

Tekan tombol 🤖 untuk bertanya soal menu dan harga. Tekan ✕, tombol **Esc**, atau area di luar jendela chat untuk menutupnya.

---

## B. Untuk Kasir dan Pemilik

Gambar layar ada di folder [`figma-kasir/`](figma-kasir/).

### 1. Masuk, daftar akun, dan ganti password
- **Masuk:** isi **Username** dan **Password**, lalu tekan **Masuk**.
- **Belum punya akun?** Tekan **Belum punya akun? Daftar**, isi username, nama kasir, dan password (dua kali). Setelah terdaftar, kasir langsung masuk.
- **Ganti password:** tekan **Ganti password** di halaman masuk. Setelah password diganti, semua perangkat yang memakai akun itu akan keluar.
- Sesi berlaku **12 jam**. Setelah itu kasir diminta masuk lagi.
- Setelah **10 kali** salah password, akun dikunci sementara selama **15 menit**.

### 2. Antrean pesanan
| Antrean kosong | Ada pesanan |
| --- | --- |
| ![Kosong](figma-kasir/HP%201%20-%20Antrean%20kosong.svg) | ![Antrean](figma-kasir/HP%202%20-%20Daftar%20antrean.svg) |

- Pesanan baru dari pelanggan muncul otomatis, karena antrean diperbarui **setiap 5 detik**.
- **Di HP:** tekan pesanan yang ingin dilayani.
- **Di laptop atau tablet:** pesanan paling depan langsung terbuka, dan antrean lain tampil di bar samping.

### 3. Langkah 1: Periksa pesanan
![Periksa](figma-kasir/HP%203%20-%20Periksa%20pesanan.svg)

1. Cocokkan isi pesanan dengan pelanggan. Jumlah bisa diubah, atau menu dihapus kalau batal.
2. Pastikan **Jenis pesanan** (makan di tempat atau bawa pulang) sudah benar.
3. Tekan **Lanjut ke pembayaran**.

### 4. Langkah 2: Terima pembayaran
![Tunai](figma-kasir/HP%204%20-%20Pembayaran%20tunai.svg)

- **Tunai:** isi **Uang diterima**. **Kembalian dihitung otomatis.** Jika uangnya kurang dari total, muncul peringatan.
- **QRIS:** pastikan pembayaran sudah masuk ke akun warung.
- Tekan **Tandai lunas Rp …** untuk mencatat pembayaran.

### 5. Pesanan lunas
![Lunas](figma-kasir/HP%205%20-%20Lunas.svg)

Pesanan pindah dari antrean ke **Riwayat**, dan halaman pelanggan berubah menjadi **LUNAS**. Tekan **Pesanan berikutnya** untuk lanjut melayani.

### 6. Riwayat penjualan
![Riwayat](figma-kasir/HP%206%20-%20Riwayat.svg)

Buka menu **Riwayat**, lalu pilih **Tanggal** untuk melihat pesanan lunas pada hari itu.

### 7. Dashboard penjualan (untuk pemilik)
Buka menu **Dashboard**, lalu pilih periode:
- **Harian** (tampilan awal): langsung menampilkan penjualan **hari ini**. Pindah hari dengan tombol panah kiri dan kanan, atau pilih tanggal lewat kotak tanggal. Tekan **Hari ini** untuk kembali ke hari ini.
- **Per bulan:** pindah bulan dengan tombol panah kiri dan kanan.

Dashboard menampilkan pendapatan, jumlah transaksi, rata-rata per transaksi, porsi terjual, menu terlaris, dan metode pembayaran. Mode harian menampilkan grafik garis **pendapatan per jam**, untuk melihat jam ramai. Arahkan kursor atau sentuh grafik untuk melihat angka tiap jam. Mode per bulan menampilkan grafik pendapatan per hari. Angkanya **hanya dihitung dari pesanan yang sudah lunas**.

### 8. Keluar
Tekan **Keluar** di menu samping (laptop) atau di halaman Antrean (HP).

---

## C. Kalau ada masalah

| Pesan yang muncul | Artinya | Yang perlu dilakukan |
| --- | --- | --- |
| *Server tidak dapat dihubungi. Periksa koneksi lalu coba lagi.* | Internet putus atau server mati | Cek internet, lalu coba lagi. Jika masih gagal, hubungi tim teknis. |
| *Gagal memperbarui. Mencoba lagi...* (halaman pelanggan) | Status pesanan gagal diambil sesaat | Tunggu saja. Halaman akan mencoba lagi sendiri setiap 5 detik. |
| *Terlalu banyak percobaan. Coba lagi dalam 15 menit.* | Password salah lebih dari 10 kali | Tunggu 15 menit, atau minta bantuan pemilik. |
| *Isi nama dulu supaya kasir mudah memanggilmu.* | Nama pemesan kosong | Isi nama di halaman keranjang. |
| *Uang yang diterima kurang dari total.* | Nominal tunai kurang | Periksa kembali uang dari pelanggan. |
| *Asisten belum tersedia. Coba lagi nanti.* | Layanan asisten AI sedang tidak aktif | Tanyakan langsung ke kasir. |
| Halaman kasir kembali ke halaman masuk | Sesi 12 jam habis, atau password diganti | Masuk lagi. |
