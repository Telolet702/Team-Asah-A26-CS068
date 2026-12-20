import { db } from '../db.js'

const DAY_MS = 24 * 60 * 60 * 1000

// Semua tanggal YYYY-MM-DD dari from sampai to, termasuk keduanya.
export function datesBetween(from, to) {
  const dates = []
  for (let t = Date.parse(from); t <= Date.parse(to); t += DAY_MS) {
    dates.push(new Date(t).toISOString().slice(0, 10))
  }
  return dates
}

// Ringkasan pesanan lunas, dikelompokkan menurut tanggal pesanan (WITA) seperti halaman riwayat.
// PostgreSQL mengembalikan hasil sum dan count sebagai teks, sehingga perlu Number().
export async function salesReport({ from, to }) {
  const paidOrders = () => db('orders').where({ status: 'paid' }).whereBetween('order_date', [from, to])

  const [days, methods, menus] = await Promise.all([
    paidOrders().groupBy('order_date').select('order_date').sum({ revenue: 'total' }).count({ transactions: '*' }),
    paidOrders()
      .join('payments', 'payments.order_id', 'orders.id')
      .groupBy('payments.method')
      .select('payments.method')
      .sum({ revenue: 'payments.amount' })
      .count({ transactions: '*' }),
    paidOrders()
      .join('order_items', 'order_items.order_id', 'orders.id')
      .join('menus', 'menus.id', 'order_items.menu_id')
      .groupBy('menus.id', 'menus.name')
      .select({ menu_id: 'menus.id', name: 'menus.name' })
      .sum({ qty: 'order_items.qty', revenue: db.raw('order_items.price * order_items.qty') }),
  ])

  const byDate = new Map(days.map((d) => [d.order_date, d]))
  const byMethod = new Map(methods.map((m) => [m.method, m]))
  const totals = (row) => ({ revenue: Number(row?.revenue ?? 0), transactions: Number(row?.transactions ?? 0) })

  const daily = datesBetween(from, to).map((date) => ({ date, ...totals(byDate.get(date)) }))
  return {
    from,
    to,
    revenue: daily.reduce((sum, d) => sum + d.revenue, 0),
    transactions: daily.reduce((sum, d) => sum + d.transactions, 0),
    daily,
    methods: ['cash', 'qris'].map((method) => ({ method, ...totals(byMethod.get(method)) })),
    menus: menus
      .map((m) => ({ ...m, qty: Number(m.qty), revenue: Number(m.revenue) }))
      .sort((a, b) => b.qty - a.qty || b.revenue - a.revenue || a.menu_id - b.menu_id),
  }
}
