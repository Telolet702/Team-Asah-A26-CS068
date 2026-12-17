import { HttpError } from './errors.js'

const MAX_QTY = 99
const MAX_NAME = 40
const MAX_INT = 2147483647 // batas integer PostgreSQL

export const isPositiveInt = (value) => Number.isInteger(value) && value > 0 && value <= MAX_INT

export function parseOrderId(value) {
  const id = /^\d+$/.test(value) ? Number(value) : NaN
  if (!isPositiveInt(id)) throw new HttpError(404, 'Pesanan tidak ditemukan.')
  return id
}

// Mengembalikan nama yang sudah dirapikan, atau null jika kosong.
export function parseName(value) {
  if (value === undefined || value === null) return null
  if (typeof value !== 'string') throw new HttpError(400, 'Nama harus berupa teks.')
  const name = value.trim()
  if (name.length > MAX_NAME) throw new HttpError(400, `Nama maksimal ${MAX_NAME} karakter.`)
  return name || null
}

// [{ menu_id, qty }] -> Map(menu_id -> qty). Menu yang ditulis dua kali dijumlahkan.
export function parseItems(items, emptyMessage) {
  if (!Array.isArray(items) || items.length === 0) throw new HttpError(400, emptyMessage)
  const qtyByMenu = new Map()
  for (const item of items) {
    if (!isPositiveInt(item?.menu_id)) throw new HttpError(400, 'Menu tidak valid.')
    if (!isPositiveInt(item.qty)) {
      throw new HttpError(400, 'Jumlah menu harus berupa bilangan bulat minimal 1.')
    }
    const qty = (qtyByMenu.get(item.menu_id) ?? 0) + item.qty
    if (qty > MAX_QTY) throw new HttpError(400, `Jumlah per menu maksimal ${MAX_QTY}.`)
    qtyByMenu.set(item.menu_id, qty)
  }
  return qtyByMenu
}

export function parseOrderType(value) {
  if (value !== 'dine_in' && value !== 'takeaway') {
    throw new HttpError(400, 'Jenis pesanan harus "dine_in" atau "takeaway".')
  }
  return value
}

export function parseDate(value) {
  const time = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? Date.parse(value) : NaN
  // Perbandingan ulang menolak tanggal yang tidak ada, misalnya 2026-02-30.
  if (Number.isNaN(time) || !new Date(time).toISOString().startsWith(value)) {
    throw new HttpError(400, 'Tanggal harus berformat YYYY-MM-DD.')
  }
  return value
}
