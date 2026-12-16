export const rupiah = (n) => 'Rp ' + Number(n).toLocaleString('id-ID')

export const jam = (iso) =>
  new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' })

// YYYY-MM-DD dalam WIB, sama dengan order_date di back-end.
export const hariIni = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())

export const ORDER_TYPES = { dine_in: 'Makan di tempat', takeaway: 'Bawa pulang' }
export const METHODS = { cash: 'Tunai', qris: 'QRIS' }

export const orderTitle = (order) => order.customer_name || 'Tanpa Nama'

export const countItems = (items) => items.reduce((sum, i) => sum + i.qty, 0)

export const itemsText = (items, separator = ', ') => items.map((i) => `${i.qty}× ${i.name}`).join(separator)

export const tanggal = (iso) =>
  new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' })
