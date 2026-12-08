// Data sementara (fallback). Nama & harga HARUS sama dengan katalog resmi di main.py (AE).
const raw = {
  Makanan: [
    ['Mie Ayam', 18000], ['Mie Ayam Bakso', 25000], ['Mie Ayam Tetelan', 25000],
    ['Mie Ayam Bakso Tetelan', 28000], ['Bakso Komplit', 28000], ['Bakso Urat', 28000], ['Bakso Halus', 28000],
  ],
  Minuman: [
    ['Air Mineral', 5000], ['Air Es / Es Batu', 2000], ['Es Teh', 5000], ['Teh Panas', 5000],
    ['Es Jeruk', 7000], ['Jeruk Panas', 7000], ['Es Jeruk Nipis', 7000], ['Jeruk Nipis Panas', 7000],
  ],
  Tambahan: [
    ['Kerupuk Gantung', 2000], ['Kerupuk Meja', 5000], ['Telur', 5000], ['Lontong', 4000],
    ['Tambah Ayam', 5000], ['Tambah Tetelan', 5000], ['Keripik Pangsit Isi 5', 5000], ['Ceker', 5000], ['Kacang', 5000],
  ],
}
let id = 0

const IMAGES = {
  // Makanan
  'Mie Ayam': 'mie_Ayam.jpg',
  'Mie Ayam Bakso': 'mie_ayam_bakso.jpg',
  'Mie Ayam Tetelan': 'mie_ayam_tetelan.jpg',
  'Mie Ayam Bakso Tetelan': 'mie_ayam_bakso_tetelan.jpg',
  'Bakso Komplit': 'bakso_komplit.jpg',
  'Bakso Urat': 'bakso_urat.jpg',
  'Bakso Halus': 'bakso_halus.jpg',

  // Minuman
  'Air Mineral': 'air_mineral.jpg',
  'Air Es / Es Batu': 'air_es.jpg',
  'Es Teh': 'es_teh.jpeg',
  'Teh Panas': 'teh_panas.jpg',
  'Es Jeruk': 'es_jeruk.jpg',
  'Jeruk Panas': 'jeruk_panas.jpg',
  'Es Jeruk Nipis': 'es_jeruk_nipis.jpg',
  'Jeruk Nipis Panas': 'jeruk_nipis_panas.jpg',

  // Tambahan
  'Kerupuk Gantung': 'kerupuk_gantung.jpg',
  'Kerupuk Meja': 'kerupuk_meja.jpg',
  'Telur': 'telur.jpg',
  'Lontong': 'lontong.jpg',
  'Tambah Ayam': 'tambah_ayam.jpg',
  'Tambah Tetelan': 'tmbhn_tetelan.jpg',
  'Keripik Pangsit Isi 5': 'keripik_pangsit.jpg',
  'Ceker': 'ceker.jpg',
  'Kacang': 'kacang.jpg',
}

export const MENU = Object.entries(raw).flatMap(([category, list]) =>
  list.map(([name, price]) => ({
    id: ++id,
    name,
    price,
    category,
    image: IMAGES[name] ? `/img/${IMAGES[name]}` : null,
  }))
)
export const CATEGORIES = ['Semua', 'Makanan', 'Minuman', 'Tambahan']



