import { jam, METHODS, ORDER_TYPES, orderTitle, rupiah, tanggal } from '../lib/format'
import Icon from './Icon'
import Screen from './Screen'

export default function DoneStep({ order, hasNext, onNext, onClose }) {
  const payment = order.payments[0]
  const details = [
    ['Pesanan', `#${order.queue_number} ${orderTitle(order)}`],
    ['Waktu', `${tanggal(order.paid_at)} · ${jam(order.paid_at)}`],
    ['Metode', METHODS[payment.method]],
    ['Jenis pesanan', ORDER_TYPES[order.order_type]],
  ]
  if (payment.method === 'cash') details.push(['Uang diterima', rupiah(payment.cash_received)])

  return (
    <Screen
      bar="Status pesanan"
      onBack={onClose}
      aside={
        <section className="card">
          <h2 className="font-bold">Isi pesanan</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {order.items.map((i) => (
              <li key={i.menu_id} className="flex justify-between gap-3">
                <span className="text-muted">{i.qty}× {i.name}</span>
                <span className="shrink-0 font-medium tabular-nums">{rupiah(i.subtotal)}</span>
              </li>
            ))}
          </ul>
        </section>
      }
      footer={
        <>
          {hasNext && (
            <button autoFocus onClick={onNext} className="btn-primary">
              <Icon name="next" /> Pesanan berikutnya
            </button>
          )}
          <button onClick={onClose} className={hasNext ? 'btn-soft md:hidden' : 'btn-primary'}>
            Kembali ke antrean
          </button>
        </>
      }
    >
      <section role="status" className="rounded-2xl bg-leaf-light p-6 text-center text-leaf">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white">
          <Icon name="check" className="h-7 w-7" />
        </span>
        <h1 className="mt-4 text-2xl font-bold">Pesanan lunas</h1>
        {payment.change > 0 ? (
          <p className="mt-1 text-lg font-semibold">Kembalian {rupiah(payment.change)}</p>
        ) : (
          <p className="mt-1 text-sm">Pembayaran sudah dicatat.</p>
        )}
      </section>

      <section className="card">
        <h2 className="font-bold">Bukti pembayaran</h2>
        <dl className="mt-3 space-y-2 text-sm">
          {details.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3">
              <dt className="shrink-0 text-muted">{label}</dt>
              <dd className="min-w-0 break-words text-right font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 flex justify-between border-t border-line pt-3 font-bold">
          <span>Total dibayar</span>
          <span className="tabular-nums text-maroon-light">{rupiah(order.total)}</span>
        </p>
      </section>
    </Screen>
  )
}
