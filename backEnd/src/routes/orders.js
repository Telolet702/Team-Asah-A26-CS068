import { Router } from 'express'
import { HttpError } from '../errors.js'
import { createOrder, getOrder, listOrders, todayWib, updateOrder } from '../services/orders.js'
import { payOrder } from '../services/payments.js'
import { isPositiveInt, parseDate, parseItems, parseName, parseOrderId, parseOrderType } from '../validation.js'

export const ordersRouter = Router()

const EMPTY_ORDER = 'Pesanan masih kosong. Pilih minimal satu menu.'

ordersRouter.get('/', async (req, res) => {
  const { status, date } = req.query
  if (status !== undefined && status !== 'pending' && status !== 'paid') {
    throw new HttpError(400, 'Status harus "pending" atau "paid".')
  }
  res.json(await listOrders({ status, date: date === undefined ? todayWib() : parseDate(date) }))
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

ordersRouter.patch('/:id', async (req, res) => {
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

ordersRouter.post('/:id/payments', async (req, res) => {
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
