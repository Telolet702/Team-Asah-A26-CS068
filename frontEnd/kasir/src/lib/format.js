export const rupiah = (n) => 'Rp ' + Number(n).toLocaleString('id-ID')

// Untuk sumbu grafik: Rp 1,5 jt
export const rupiahSingkat = (n) => {
  if (n >= 1e6) return `Rp ${(n / 1e6).toLocaleString('id-ID')} jt`
  return n >= 1e3 ? `Rp ${(n / 1e3).toLocaleString('id-ID')} rb` : `Rp ${n}`
}

export const jam = (iso) =>
  new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Makassar' })

// YYYY-MM-DD dalam WITA, sama dengan order_date di back-end.
export const hariIni = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Makassar' }).format(new Date())

export const ORDER_TYPES = { dine_in: 'Makan di tempat', takeaway: 'Bawa pulang' }
export const METHODS = { cash: 'Tunai', qris: 'QRIS' }

export const orderTitle = (order) => order.customer_name || 'Tanpa Nama'

export const countItems = (items) => items.reduce((sum, i) => sum + i.qty, 0)

export const itemsText = (items, separator = ', ') => items.map((i) => `${i.qty}× ${i.name}`).join(separator)

export const tanggal = (iso) =>
  new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Makassar' })
