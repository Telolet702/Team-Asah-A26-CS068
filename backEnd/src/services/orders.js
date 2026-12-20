import { db } from '../db.js'
import { HttpError } from '../errors.js'

const witaDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Makassar',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})
export const todayWita = () => witaDate.format(new Date())

function groupBy(rows, key) {
  const groups = new Map()
  for (const row of rows) {
    if (!groups.has(row[key])) groups.set(row[key], [])
    groups.get(row[key]).push(row)
  }
  return groups
}

const toItem = ({ menu_id, name, price, qty }) => ({ menu_id, name, price, qty, subtotal: price * qty })

// Melengkapi baris tabel orders dengan item dan pembayarannya.
async function withDetails(orders, conn) {
  const ids = orders.map((o) => o.id)
  if (ids.length === 0) return []

  const items = await conn('order_items').whereIn('order_id', ids).orderBy('id')
  const payments = await conn('payments').whereIn('order_id', ids).orderBy('id')

  const itemsByOrder = groupBy(items, 'order_id')
  const paymentsByOrder = groupBy(payments, 'order_id')

  return orders.map((o) => ({
    id: o.id,
    queue_number: o.queue_number,
    order_date: o.order_date,
    customer_name: o.customer_name,
    order_type: o.order_type,
    status: o.status,
    total: o.total,
    created_at: o.created_at,
    paid_at: o.paid_at,
    items: (itemsByOrder.get(o.id) ?? []).map(toItem),
    payments: (paymentsByOrder.get(o.id) ?? []).map((p) => ({
      id: p.id,
      method: p.method,
      amount: p.amount,
      cash_received: p.cash_received,
      change: p.cash_received === null ? null : p.cash_received - p.amount,
      paid_at: p.paid_at,
    })),
  }))
}

export async function getOrder(id, conn = db) {
  const row = await conn('orders').where({ id }).first()
  if (!row) throw new HttpError(404, 'Pesanan tidak ditemukan.')
  return (await withDetails([row], conn))[0]
}

// Antrean diurutkan dari nomor terkecil, riwayat dari yang terakhir dibayar.
export async function listOrders({ status, date }) {
  const query = db('orders').where({ order_date: date })
  if (status) query.where({ status })
  if (status === 'paid') query.orderBy('paid_at', 'desc')
  query.orderBy('queue_number')
  return withDetails(await query, db)
}

const totalOf = (items) => items.reduce((sum, i) => sum + i.price * i.qty, 0)

async function buildItems(qtyByMenu, trx) {
  const menus = await trx('menus').whereIn('id', [...qtyByMenu.keys()])
  if (menus.length !== qtyByMenu.size) throw new HttpError(400, 'Ada menu yang tidak tersedia.')
  const menuById = new Map(menus.map((m) => [m.id, m]))
  return [...qtyByMenu].map(([menuId, qty]) => {
    const { name, price } = menuById.get(menuId)
    return { menu_id: menuId, name, price, qty }
  })
}

export async function createOrder({ customerName, orderType, qtyByMenu }) {
  return db.transaction(async (trx) => {
    const items = await buildItems(qtyByMenu, trx)

    // Satu perintah atomik, sehingga dua pesanan bersamaan tidak mendapat nomor yang sama.
    const orderDate = todayWita()
    const [counter] = await trx('queue_counters')
      .insert({ order_date: orderDate, last_number: 1 })
      .onConflict('order_date')
      .merge({ last_number: trx.raw('queue_counters.last_number + 1') })
      .returning('last_number')

    const [{ id }] = await trx('orders')
      .insert({
        order_date: orderDate,
        queue_number: counter.last_number,
        customer_name: customerName,
        order_type: orderType,
        status: 'pending',
        total: totalOf(items),
        created_at: new Date().toISOString(),
      })
      .returning('id')
    await trx('order_items').insert(items.map((i) => ({ ...i, order_id: id })))

    return getOrder(id, trx)
  })
}

// Mengunci baris pesanan selama transaksi agar pembayaran dan perubahan isi tidak saling mendahului.
// Di SQLite forUpdate() tidak berpengaruh, tetapi transaksinya memang sudah berjalan bergantian.
export async function lockOrder(id, trx) {
  const row = await trx('orders').where({ id }).forUpdate().first()
  if (!row) throw new HttpError(404, 'Pesanan tidak ditemukan.')
  return row
}

// qtyByMenu menggantikan seluruh isi pesanan. orderType atau qtyByMenu undefined = tidak diubah.
export async function updateOrder(id, { orderType, qtyByMenu }) {
  return db.transaction(async (trx) => {
    const order = await lockOrder(id, trx)
    if (order.status === 'paid') throw new HttpError(409, 'Pesanan tidak dapat diubah karena sudah lunas.')

    if (orderType) await trx('orders').where({ id }).update({ order_type: orderType })

    if (qtyByMenu) {
      // Menu yang sudah dipesan memakai harga saat memesan, bukan harga terbaru.
      const ordered = new Map((await trx('order_items').where({ order_id: id })).map((i) => [i.menu_id, i]))
      const items = (await buildItems(qtyByMenu, trx)).map((item) => {
        const { name, price } = ordered.get(item.menu_id) ?? item
        return { ...item, name, price, order_id: id }
      })
      await trx('order_items').where({ order_id: id }).del()
      await trx('order_items').insert(items)
      await trx('orders').where({ id }).update({ total: totalOf(items) })
    }
    return getOrder(id, trx)
  })
}
