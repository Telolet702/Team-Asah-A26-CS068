// Perhitungan tanggal laporan. Semua tanggal berupa teks YYYY-MM-DD, dihitung dalam UTC agar tidak bergeser.
const DAY_MS = 24 * 60 * 60 * 1000
const toDate = (ms) => new Date(ms).toISOString().slice(0, 10)

// shiftMonth('2026-01', -1) -> '2025-12'
export function shiftMonth(month, by) {
  const [year, number] = month.split('-').map(Number)
  return toDate(Date.UTC(year, number - 1 + by, 1)).slice(0, 7)
}

// days: lebar sumbu grafik. Bulan berjalan tetap digambar sebulan penuh walaupun datanya baru sampai hari ini.
export function monthPeriod(month, today) {
  const start = `${month}-01`
  const end = toDate(Date.parse(`${shiftMonth(month, 1)}-01`) - DAY_MS)
  return { from: start, to: end < today ? end : today, days: Number(end.slice(8)) }
}

// shiftDay('2026-01-01', -1) -> '2025-12-31'
export const shiftDay = (date, by) => toDate(Date.parse(date) + by * DAY_MS)

export const dayPeriod = (date) => ({ from: date, to: date, days: 1 })

export const monthLabel = (month) =>
  new Date(`${month}-01`).toLocaleDateString('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' })
