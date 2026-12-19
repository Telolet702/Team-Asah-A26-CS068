import { Router } from 'express'
import { requireCashier } from '../auth.js'
import { HttpError } from '../errors.js'
import { createOrder, getOrder, listOrders, todayWita, updateOrder } from '../services/orders.js'
import { payOrder } from '../services/payments.js'
import { isPositiveInt, parseDate, parseItems, parseName, parseOrderId, parseOrderType } from '../validation.js'

export const ordersRouter = Router()

const EMPTY_ORDER = 'Pesanan masih kosong. Pilih minimal satu menu.'

// Tanpa login, halaman customer hanya boleh melihat nomor antrean untuk menghitung posisinya.
// Jika token dikirim, token itu harus sah, sehingga kasir yang sesinya habis tetap mendapat 401.
const isPublicQueue = (req) => req.query.status === 'pending' && !req.get('Authorization')
const toPublic = ({ id, queue_number, status }) => ({ id, queue_number, status })

ordersRouter.get('/', (req, res, next) => (isPublicQueue(req) ? next() : requireCashier(req, res, next)))
ordersRouter.get('/', async (req, res) => {
  const { status, date } = req.query
  if (status !== undefined && status !== 'pending' && status !== 'paid') {
    throw new HttpError(400, 'Status harus "pending" atau "paid".')
  }
  const orders = await listOrders({ status, date: date === undefined ? todayWita() : parseDate(date) })
  res.json(isPublicQueue(req) ? orders.map(toPublic) : orders)
})

ordersRouter.post('/', async (req, res) => {
  const { customer_name, order_type = 'dine_in', items } = req.body ?? {}
  const order = await createOrder({
    customerName: parseName(customer_name),
    orderType: parseOrderType(order_type),
    qtyByMenu: parseItems(items, EMPTY_ORDER),
  })
  res.status(201).json(order)
})

ordersRouter.get('/:id', async (req, res) => {
  res.json(await getOrder(parseOrderId(req.params.id)))
})

ordersRouter.patch('/:id', requireCashier, async (req, res) => {
  const id = parseOrderId(req.params.id)
  const { order_type, items } = req.body ?? {}
  if (order_type === undefined && items === undefined) {
    throw new HttpError(400, 'Tidak ada perubahan yang dikirim.')
  }
  res.json(
    await updateOrder(id, {
      orderType: order_type === undefined ? undefined : parseOrderType(order_type),
      qtyByMenu: items === undefined ? undefined : parseItems(items, EMPTY_ORDER),
    })
  )
})

ordersRouter.post('/:id/payments', requireCashier, async (req, res) => {
  const id = parseOrderId(req.params.id)
  const { method, cash_received } = req.body ?? {}

  if (method !== 'cash' && method !== 'qris') {
    throw new HttpError(400, 'Pilih metode pembayaran: tunai atau QRIS.')
  }
  // cash_received boleh tidak dikirim, tetapi jika dikirim harus berisi nominal.
  if (cash_received !== undefined) {
    if (method !== 'cash') throw new HttpError(400, 'Uang diterima hanya untuk pembayaran tunai.')
    if (!isPositiveInt(cash_received)) {
      throw new HttpError(400, 'Isi uang yang diterima dengan nominal yang benar.')
    }
  }

  res.json(await payOrder(id, { method, cashReceived: cash_received ?? null }))
})
