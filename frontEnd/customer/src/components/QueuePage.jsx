import { useEffect, useState } from 'react'
import { getOrder, getPendingOrders } from '../lib/api'
import { rupiah } from '../lib/format'

const POLL_MS = 5000

export default function QueuePage({ order, onNewOrder }) {
  // order: { id, queue_number, total, lines: [{ item, qty }] }
  const [status, setStatus] = useState('pending') // pending | paid
  const [ahead, setAhead] = useState(null)
  const [stale, setStale] = useState(false) // true jika pembaruan terakhir gagal

  useEffect(() => {
    if (status === 'paid') return
    let alive = true
    async function refresh() {
      try {
        const [o, pending] = await Promise.all([getOrder(order.id), getPendingOrders()])
        if (!alive) return
        setStatus(o.status)
        setAhead(pending.filter((p) => p.queue_number < order.queue_number).length)
        setStale(false)
      } catch {
        if (alive) setStale(true) // pertahankan data terakhir, tampilkan peringatan kecil
      }
    }
    refresh()
    const t = setInterval(refresh, POLL_MS)
    return () => { alive = false; clearInterval(t) }
  }, [order.id, order.queue_number, status])

  const paid = status === 'paid'

  return (
    <div className="mx-auto min-h-screen max-w-md bg-cream pb-10">
      <header className="bg-maroon px-4 py-4 text-center text-white">
        <p className="text-xs">{paid ? 'Pesanan selesai' : 'Pesanan terkirim ke kasir'}</p>
      </header>

      <div className="mx-4 -mt-1 rounded-b-2xl bg-white p-6 text-center shadow-sm">
        <p className="text-xs text-neutral-500">Nomor antrean kamu</p>
        <p className="mt-1 text-6xl font-bold text-maroon">{order.queue_number ?? '-'}</p>
        <span className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-medium ${paid ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
          {paid ? 'Lunas' : 'Menunggu pembayaran'}
        </span>
        {!paid && (
          <p className="mt-3 text-sm text-neutral-600">
            {ahead === null ? 'Memeriksa antrean...' : ahead === 0 ? 'Giliran kamu berikutnya.' : `${ahead} pesanan di depan kamu.`}
          </p>
        )}
        {paid ? (
          <p className="mt-3 text-sm text-neutral-600">Terima kasih! Pesananmu sedang disiapkan.</p>
        ) : (
          <p className="mt-3 text-xs text-neutral-500">Silakan menuju kasir untuk membayar (Tunai/QRIS).</p>
        )}
        {stale && !paid && (
          <p role="status" className="mt-3 text-xs text-red-700">Gagal memperbarui. Mencoba lagi...</p>
        )}
      </div>

      <div className="mx-4 mt-4 rounded-xl bg-white p-4 shadow-sm">
        <p className="text-sm font-semibold">Ringkasan pesanan</p>
        <ul className="mt-2 divide-y text-sm">
          {order.lines.map(({ item, qty }) => (
            <li key={item.id} className="flex justify-between py-2">
              <span>{qty}x {item.name}</span>
              <span>{rupiah(item.price * qty)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex justify-between border-t pt-2 text-sm font-semibold">
          <span>Total</span><span>{rupiah(order.total)}</span>
        </div>
      </div>

      <div className="mx-4 mt-5">
        <button onClick={onNewOrder} className="w-full rounded-lg bg-maroon py-3 text-sm font-medium text-white">
          {paid ? 'Pesan lagi' : 'Buat pesanan baru'}
        </button>
      </div>
    </div>
  )
}
