import { db } from '../db.js'
import { HttpError } from '../errors.js'
import { getOrder, lockOrder } from './orders.js'

// Mengonfirmasi pembayaran seluruh pesanan.
// Konfirmasi ulang tidak mencatat apa pun dan mengembalikan already_paid: true.
export async function payOrder(orderId, { method, cashReceived }) {
  return db.transaction(async (trx) => {
    const order = await lockOrder(orderId, trx)
    if (order.status === 'paid') return { ...(await getOrder(orderId, trx)), already_paid: true }

    if (cashReceived !== null && cashReceived < order.total) {
      throw new HttpError(400, 'Uang yang diterima kurang dari total tagihan.')
    }

    const paidAt = new Date().toISOString()
    await trx('payments').insert({
      order_id: orderId,
      method,
      amount: order.total,
      cash_received: cashReceived,
      paid_at: paidAt,
    })
    await trx('orders').where({ id: orderId }).update({ status: 'paid', paid_at: paidAt })
    return { ...(await getOrder(orderId, trx)), already_paid: false }
  })
}
