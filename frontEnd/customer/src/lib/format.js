export const rupiah = (n) => 'Rp ' + Number(n).toLocaleString('id-ID')
export const fmtDate = (iso) =>
  new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
export const typeLabel = (t) => (t === 'takeaway' ? 'Bawa pulang' : t === 'dine_in' ? 'Makan di tempat' : '')
export const methodLabel = (m) => (m === 'qris' ? 'QRIS' : 'Bayar di kasir')
