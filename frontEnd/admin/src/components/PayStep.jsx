import { useState } from 'react'
import { payOrder } from '../lib/api'
import { countItems, itemsText, METHODS, orderTitle, rupiah } from '../lib/format'
import Icon from './Icon'
import Screen from './Screen'

const METHOD_HINTS = { cash: 'Terima uang dan hitung kembalian', qris: 'Pastikan pembayaran sudah masuk' }

export default function PayStep({ order, busy, run, goTo, alert }) {
  const [method, setMethod] = useState(null)
  const [cash, setCash] = useState('') // hanya digit
  const [warning, setWarning] = useState(null)

  const change = Number(cash) - order.total

  function pay(e) {
    e.preventDefault()
    if (!method) return setWarning('Pilih metode pembayaran dulu.')
    if (method === 'cash' && !cash) return setWarning('Isi uang yang diterima.')
    if (method === 'cash' && change < 0) return setWarning('Uang yang diterima kurang dari total.')
    setWarning(null)

    const payment = { method }
    if (method === 'cash') payment.cash_received = Number(cash)
    run(() => payOrder(order.id, payment))
  }

  return (
    <form onSubmit={pay} noValidate className="contents">
      <Screen
        bar="Pembayaran"
        onBack={() => goTo('edit')}
        eyebrow="LANGKAH 2 / 2"
        title="Terima pembayaran"
        subtitle={`Antrean #${order.queue_number} · ${orderTitle(order)}`}
        aside={
          method === 'cash' && (
            <section className="card">
              <label htmlFor="cash" className="font-bold">Uang diterima</label>
              <div className="mt-3 flex gap-2">
                <input
                  id="cash"
                  autoFocus
                  autoComplete="off"
                  inputMode="numeric"
                  placeholder="Rp 0"
                  value={cash && rupiah(cash)}
                  onChange={(e) => {
                    setCash(e.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 9))
                    setWarning(null)
                  }}
                  className="field min-h-12 flex-1 text-lg font-semibold tabular-nums"
                />
                <button type="button" className="btn-outline" onClick={() => setCash(String(order.total))}>
                  Uang pas
                </button>
              </div>
              {cash && change >= 0 && (
                <p className="mt-3 flex justify-between border-t border-line pt-3 text-lg font-bold">
                  <span>Kembalian</span>
                  <span className="tabular-nums text-leaf">{rupiah(change)}</span>
                </p>
              )}
            </section>
          )
        }
        footer={
          <>
            {warning && <p role="alert" className="text-sm text-red-800">{warning}</p>}
            {alert}
            <button disabled={busy} className="btn-primary">
              <Icon name="check" /> {busy ? 'Menyimpan...' : `Tandai lunas ${rupiah(order.total)}`}
            </button>
            <button type="button" disabled={busy} className="btn-soft" onClick={() => goTo('edit')}>
              Ubah pesanan
            </button>
          </>
        }
      >
        <section className="rounded-2xl bg-maroon p-4 text-white">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm">Total pembayaran</h2>
            <span className="chip bg-sun text-maroon">{countItems(order.items)} item</span>
          </div>
          <p className="mt-2 text-3xl font-bold tabular-nums">{rupiah(order.total)}</p>
          <p className="mt-2 text-xs text-white/90">{itemsText(order.items, ' · ')}</p>
        </section>

        <fieldset>
          <legend className="pb-2 pt-2 font-bold">Metode pembayaran</legend>
          <div className="space-y-2">
            {Object.entries(METHODS).map(([key, label]) => (
              <MethodOption
                key={key}
                method={key}
                label={label}
                active={method === key}
                onSelect={() => {
                  setMethod(key)
                  setWarning(null)
                }}
              />
            ))}
          </div>
        </fieldset>
      </Screen>
    </form>
  )
}

function MethodOption({ method, label, active, onSelect }) {
  return (
    <label
      className={`relative flex cursor-pointer items-center gap-3 rounded-2xl border p-3 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-maroon-light ${
        active ? 'border-maroon-light/50 bg-blush' : 'border-line bg-white'
      }`}
    >
      <input type="radio" name="method" aria-label={label} checked={active} onChange={onSelect} className="sr-only" />
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-maroon-light ${active ? 'bg-white' : 'bg-cream'}`}>
        <Icon name={method} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{label}</span>
        <span className="block text-xs text-muted">{METHOD_HINTS[method]}</span>
      </span>
      <span className={`h-5 w-5 shrink-0 rounded-full bg-white ${active ? 'border-[6px] border-maroon-light' : 'border border-edge'}`} />
    </label>
  )
}
