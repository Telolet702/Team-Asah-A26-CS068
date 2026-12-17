import { useEffect, useState } from 'react'
import { getHistory } from '../lib/api'
import { hariIni, jam, METHODS, ORDER_TYPES, tanggal } from '../lib/format'
import OrderCard from './OrderCard'

export default function HistoryPage({ images }) {
  const [date, setDate] = useState(hariIni)
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    setOrders(null)
    setError(null)
    getHistory(date)
      .then((data) => active && setOrders(data))
      .catch((err) => active && setError(err.message))
    return () => {
      active = false
    }
  }, [date])

  return (
    <main className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-5xl px-4 py-5 md:p-6">
        <h1 className="text-2xl font-bold">Riwayat penjualan</h1>
        <p className="mt-1 text-sm text-muted">Pesanan yang sudah lunas.</p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <input
            type="date"
            aria-label="Tanggal"
            value={date}
            max={hariIni()}
            onChange={(e) => e.target.value && setDate(e.target.value)}
            className="field w-40"
          />
          {orders && <span className="chip bg-blush text-maroon-light">{orders.length} transaksi</span>}
        </div>

        {error && <p role="alert" className="card mt-4 py-8 text-center text-sm text-red-800">{error}</p>}
        {!error && orders === null && <p className="py-8 text-center text-sm text-muted">Memuat riwayat...</p>}
        {orders?.length === 0 && <p className="card mt-4 py-8 text-center text-sm text-muted">Belum ada transaksi pada tanggal ini.</p>}
        <ul className="mt-4 grid gap-3 lg:grid-cols-2">
          {orders?.map((o) => (
            <OrderCard
              key={o.id}
              order={o}
              images={images}
              heading={`#${o.queue_number}${o.customer_name ? ` ${o.customer_name}` : ''}`}
              time={`${tanggal(o.paid_at)} · ${jam(o.paid_at)}`}
              chip={<span className="chip bg-leaf-light text-leaf">Lunas</span>}
              detail={`${ORDER_TYPES[o.order_type]} · ${METHODS[o.payments[0].method]}`}
              totalLabel="Total dibayar"
            />
          ))}
        </ul>
      </div>
    </main>
  )
}
