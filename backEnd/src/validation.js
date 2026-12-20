import Joi from 'joi'
import { HttpError } from './errors.js'

const MAX_QTY = 99
const MAX_NAME = 40
const MAX_INT = 2147483647 // batas integer PostgreSQL

// Setiap schema membawa pesan kesalahannya sendiri lewat .error(), agar pesan ke pengguna tetap jelas.
const fail = (message) => new Error(message)

// Untuk object: pakai pesan dari isian yang salah, atau message jika body-nya sendiri bukan object.
const failObject = (message) => (errors) => (errors[0] instanceof Error ? errors[0] : fail(message))

// Memvalidasi value dengan schema Joi. Jika gagal, melempar HttpError dengan pesan dari schema.
export function validate(schema, value, status = 400) {
  const { error, value: result } = schema.validate(value, { convert: false })
  if (error) throw new HttpError(status, error.message)
  return result
}

const positiveInt = () => Joi.number().integer().min(1).max(MAX_INT)

export const isPositiveInt = (value) => !positiveInt().validate(value, { convert: false }).error

const orderIdSchema = Joi.string()
  .pattern(/^\d+$/)
  .custom((value, helpers) => (isPositiveInt(Number(value)) ? Number(value) : helpers.error('any.invalid')))
  .required()
  .error(fail('Pesanan tidak ditemukan.'))

export const parseOrderId = (value) => validate(orderIdSchema, value, 404)

const nameSchema = Joi.string()
  .trim()
  .allow('')
  .max(MAX_NAME)
  .allow(null)
  .messages({
    'string.base': 'Nama harus berupa teks.',
    'string.max': `Nama maksimal ${MAX_NAME} karakter.`,
  })

// Mengembalikan nama yang sudah dirapikan, atau null jika kosong.
export function parseName(value) {
  if (value === undefined || value === null) return null
  // Nama perlu dirapikan (trim), jadi di sini konversi Joi diizinkan.
  const { error, value: name } = nameSchema.validate(value)
  if (error) throw new HttpError(400, error.message)
  return name || null
}

const itemSchema = Joi.object({
  menu_id: positiveInt().required().error(fail('Menu tidak valid.')),
  qty: positiveInt().required().error(fail('Jumlah menu harus berupa bilangan bulat minimal 1.')),
})
  .unknown(true)
  .required()
  .error(failObject('Menu tidak valid.'))

// [{ menu_id, qty }] -> Map(menu_id -> qty). Menu yang ditulis dua kali dijumlahkan.
export function parseItems(items, emptyMessage) {
  const list = validate(Joi.array().min(1).required().error(fail(emptyMessage)), items)
  const qtyByMenu = new Map()
  for (const item of list) {
    validate(itemSchema, item)
    const qty = (qtyByMenu.get(item.menu_id) ?? 0) + item.qty
    if (qty > MAX_QTY) throw new HttpError(400, `Jumlah per menu maksimal ${MAX_QTY}.`)
    qtyByMenu.set(item.menu_id, qty)
  }
  return qtyByMenu
}

const orderTypeSchema = Joi.string()
  .valid('dine_in', 'takeaway')
  .required()
  .error(fail('Jenis pesanan harus "dine_in" atau "takeaway".'))

export const parseOrderType = (value) => validate(orderTypeSchema, value)

const dateSchema = Joi.string()
  .pattern(/^\d{4}-\d{2}-\d{2}$/)
  // Perbandingan ulang menolak tanggal yang tidak ada, misalnya 2026-02-30.
  .custom((value, helpers) => {
    const time = Date.parse(value)
    if (Number.isNaN(time) || !new Date(time).toISOString().startsWith(value)) {
      return helpers.error('any.invalid')
    }
    return value
  })
  .required()
  .error(fail('Tanggal harus berformat YYYY-MM-DD.'))

export const parseDate = (value) => validate(dateSchema, value)

export const orderStatusSchema = Joi.string()
  .valid('pending', 'paid')
  .error(fail('Status harus "pending" atau "paid".'))

export const paymentSchema = Joi.object({
  method: Joi.string().valid('cash', 'qris').required().error(fail('Pilih metode pembayaran: tunai atau QRIS.')),
  // cash_received boleh tidak dikirim, tetapi jika dikirim harus berisi nominal.
  cash_received: Joi.when('method', {
    is: 'cash',
    then: positiveInt().error(fail('Isi uang yang diterima dengan nominal yang benar.')),
    otherwise: Joi.forbidden().error(fail('Uang diterima hanya untuk pembayaran tunai.')),
  }),
})
  .unknown(true)
  .required()
  .error(failObject('Pilih metode pembayaran: tunai atau QRIS.'))

// Isian teks wajib (login, daftar, ganti password): semuanya harus teks yang tidak kosong.
export const requiredTextFields = (fields, message) =>
  Joi.object(Object.fromEntries(fields.map((f) => [f, Joi.string().pattern(/\S/).required()])))
    .unknown(true)
    .required()
    .error(fail(message))
