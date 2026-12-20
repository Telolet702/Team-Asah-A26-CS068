import { useMemo, useState } from 'react'
import { updateOrder } from '../lib/api'
import { jam, orderTitle, ORDER_TYPES, rupiah } from '../lib/format'
import Icon from './Icon'
import Screen from './Screen'
import Stepper from './Stepper'
import Thumb from './Thumb'

export default function EditStep({ order, images, menus = [], busy, run, goTo, alert, onClose }) {
  const [orderType, setOrderType] = useState(order.order_type)
  // Menu berjumlah 0 tetap ditampilkan agar bisa dikembalikan, dan baru dihapus saat disimpan.
  const [qty, setQty] = useState(() => Object.fromEntries(order.items.map((i) => [i.menu_id, i.qty])))
  // Menu yang ditambahkan kasir dalam sesi ini, belum ada di pesanan asli.
  const [tambahan, setTambahan] = useState([])
  const [pilihMenu, setPilihMenu] = useState(false)
  const [cari, setCari] = useState('')

  // Harga menu baru memakai harga terbaru; menu lama memakai harga saat memesan.
  const baris = [
    ...order.items,
    ...tambahan.map((m) => ({ menu_id: m.id, name: m.name, price: m.price })),
  ]

  const total = baris.reduce((sum, i) => sum + i.price * (qty[i.menu_id] ?? 0), 0)
  const count = baris.reduce((sum, i) => sum + (qty[i.menu_id] ?? 0), 0)

  const adaDiPesanan = (id) => baris.some((i) => i.menu_id === id)
  const kataCari = cari.trim().toLowerCase()
  const pilihan = useMemo(
    () => menus.filter((m) => !adaDiPesanan(m.id) && m.name.toLowerCase().includes(kataCari)),
    [menus, kataCari, baris.length]
  )

  function tambah(menu) {
    setTambahan((t) => [...t, menu])
    setQty((q) => ({ ...q, [menu.id]: 1 }))
    setCari('')
  }

  async function next() {
    const changes = {}
    if (orderType !== order.order_type) changes.order_type = orderType

    const jumlahBerubah = order.items.some((i) => i.qty !== qty[i.menu_id])
    const adaTambahan = tambahan.some((m) => qty[m.id] > 0)
    if (jumlahBerubah || adaTambahan) {
      changes.items = baris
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
          {baris.map((item) => {
            const n = qty[item.menu_id] ?? 0
            const baru = tambahan.some((m) => m.id === item.menu_id)
            return (
              <li key={item.menu_id} className="flex items-center gap-3 py-3 last:pb-0">
                <Thumb src={images[item.menu_id]} className={`h-16 w-16 rounded-xl ${n === 0 ? 'opacity-40' : ''}`} />
                <div className="min-w-0 flex-1 text-sm">
                  <p className={`font-semibold ${n === 0 ? 'text-muted' : ''}`}>
                    {item.name}
                    {baru && <span className="ml-2 chip bg-sun text-maroon">baru</span>}
                  </p>
                  <p className={`mt-1 ${n === 0 ? 'text-muted' : 'font-medium text-maroon-light'}`}>
                    {n === 0 ? 'Akan dihapus' : rupiah(item.price)}
                  </p>
                </div>
                <Stepper
                  label={item.name}
                  value={n}
                  max={99}
                  onChange={(value) => setQty((q) => ({ ...q, [item.menu_id]: value }))}
                />
              </li>
            )
          })}
        </ul>

        {/* Pembeli sering menambah pesanan setelah antre, jadi kasir harus bisa menambah menu di sini. */}
        <div className="border-t border-line pt-3">
          {!pilihMenu ? (
            <button
              type="button"
              onClick={() => setPilihMenu(true)}
              disabled={menus.length === 0}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-maroon-light text-sm font-semibold text-maroon-light disabled:opacity-40"
            >
              + Tambah menu
            </button>
          ) : (
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">Pilih menu</h3>
                <button type="button" onClick={() => { setPilihMenu(false); setCari('') }} className="px-2 text-sm text-muted">
                  Tutup
                </button>
              </div>
              <input
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder="Cari menu..."
                className="mt-2 w-full rounded-lg border border-line px-3 py-2 text-sm"
              />
              <ul className="mt-2 max-h-64 divide-y divide-line overflow-y-auto">
                {pilihan.map((m) => (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => tambah(m)}
                      className="flex w-full items-center gap-3 py-2 text-left"
                    >
                      <Thumb src={m.image} className="h-12 w-12 rounded-lg" />
                      <span className="min-w-0 flex-1 text-sm">
                        <span className="block truncate font-medium">{m.name}</span>
                        <span className="block text-xs text-maroon-light">{rupiah(m.price)}</span>
                      </span>
                      <span className="chip bg-blush text-maroon-light">Tambah</span>
                    </button>
                  </li>
                ))}
                {pilihan.length === 0 && (
                  <li className="py-3 text-center text-sm text-muted">
                    {kataCari ? 'Menu tidak ditemukan.' : 'Semua menu sudah ada di pesanan.'}
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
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
