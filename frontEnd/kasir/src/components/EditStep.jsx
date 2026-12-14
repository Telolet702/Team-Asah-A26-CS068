import { useState } from 'react'
import { updateOrder } from '../lib/api'
import { jam, orderTitle, ORDER_TYPES, rupiah } from '../lib/format'
import Icon from './Icon'
import Screen from './Screen'
import Stepper from './Stepper'
import Thumb from './Thumb'

export default function EditStep({ order, images, busy, run, goTo, alert, onClose }) {
  const [orderType, setOrderType] = useState(order.order_type)
  // Menu berjumlah 0 tetap ditampilkan agar bisa dikembalikan, dan baru dihapus saat disimpan.
  const [qty, setQty] = useState(() => Object.fromEntries(order.items.map((i) => [i.menu_id, i.qty])))

  const total = order.items.reduce((sum, i) => sum + i.price * qty[i.menu_id], 0)
  const count = order.items.reduce((sum, i) => sum + qty[i.menu_id], 0)

  async function next() {
    const changes = {}
    if (orderType !== order.order_type) changes.order_type = orderType
    if (order.items.some((i) => i.qty !== qty[i.menu_id])) {
      changes.items = order.items
        .filter((i) => qty[i.menu_id] > 0)
        .map((i) => ({ menu_id: i.menu_id, qty: qty[i.menu_id] }))
    }
    if (Object.keys(changes).length === 0 || (await run(() => updateOrder(order.id, changes)))) goTo('pay')
  }

  return (
    <Screen
      bar="Periksa pesanan"
      onBack={onClose}
      eyebrow="LANGKAH 1 / 2"
      title={`Pesanan ${orderTitle(order)}`}
      subtitle={`Antrean #${order.queue_number} · Masuk ${jam(order.created_at)}`}
      aside={
        <section className="card">
          <h2 className="font-bold">Ringkasan pesanan</h2>
          <p className="mt-3 flex justify-between text-sm">
            <span className="text-muted">Jumlah</span>
            <span className="font-medium">{count} item</span>
          </p>
          <p className="mt-3 flex justify-between border-t border-line pt-3 font-bold">
            <span>Total</span>
            <span className="tabular-nums text-maroon-light">{rupiah(total)}</span>
          </p>
        </section>
      }
      footer={
        <>
          {total === 0 && <p className="text-sm text-red-800">Pesanan harus berisi minimal satu menu.</p>}
          {alert}
          <button disabled={busy || total === 0} onClick={next} className="btn-primary">
            <Icon name="next" /> {busy ? 'Menyimpan...' : 'Lanjut ke pembayaran'}
          </button>
        </>
      }
    >
      <section className="card">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <h2 className="font-bold">Isi pesanan</h2>
          <span className="chip bg-blush text-maroon-light">{count} item</span>
        </div>
        <ul className="divide-y divide-line">
          {order.items.map((item) => {
            const n = qty[item.menu_id]
            return (
              <li key={item.menu_id} className="flex items-center gap-3 py-3 last:pb-0">
                <Thumb src={images[item.menu_id]} className={`h-16 w-16 rounded-xl ${n === 0 ? 'opacity-40' : ''}`} />
                <div className="min-w-0 flex-1 text-sm">
                  <p className={`font-semibold ${n === 0 ? 'text-muted' : ''}`}>{item.name}</p>
                  <p className={`mt-1 ${n === 0 ? 'text-muted' : 'font-medium text-maroon-light'}`}>
                    {n === 0 ? 'Akan dihapus' : rupiah(item.price)}
                  </p>
                </div>
                <Stepper label={item.name} value={n} max={99} onChange={(value) => setQty((q) => ({ ...q, [item.menu_id]: value }))} />
              </li>
            )
          })}
        </ul>
      </section>

      <section className="card">
        <h2 className="font-bold">Jenis pesanan</h2>
        <div className="mt-3 grid grid-cols-[1.15fr_1fr] gap-2" role="group" aria-label="Jenis pesanan">
          {Object.entries(ORDER_TYPES).map(([key, label]) => (
            <button
              key={key}
              aria-pressed={orderType === key}
              onClick={() => setOrderType(key)}
              className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border px-1 text-sm ${
                orderType === key ? 'border-maroon-light bg-blush font-semibold text-maroon-light' : 'border-line text-muted'
              }`}
            >
              <Icon name={key} /> {label}
            </button>
          ))}
        </div>
      </section>
    </Screen>
  )
}
