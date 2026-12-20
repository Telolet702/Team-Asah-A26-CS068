import Recommendations from './Recommendations'
import SubHeader from './SubHeader'
import { rupiah } from '../lib/format'

export default function CartPage({ lines, total, menu, name, setName, nameError, onBack, onSetQty, onRemove, onAdd, onNext }) {
  const empty = lines.length === 0
  return (
    <div className="mx-auto min-h-dvh max-w-xl bg-cream pb-28">
      <SubHeader title="Keranjang pesanan" onBack={onBack} />
      {empty ? (
        <p className="p-10 text-center text-sm text-neutral-500">Keranjang masih kosong.</p>
      ) : (
        <ul className="mx-4 mt-4 divide-y rounded-2xl bg-white px-4">
          {lines.map(({ item, qty }) => (
            <li key={item.id} className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm font-medium">{item.name}</p>
                <p className="text-xs text-neutral-500">{rupiah(item.price)}</p>
              </div>
              <div className="flex items-center gap-2">
                <button aria-label="Kurangi" className="px-2" onClick={() => onSetQty(item.id, qty - 1)}>−</button>
                <span className="w-5 text-center text-sm">{qty}</span>
                <button aria-label="Tambah" className="px-2" onClick={() => onSetQty(item.id, qty + 1)}>+</button>
                <button aria-label={`Hapus ${item.name}`} className="ml-2 text-red-700" onClick={() => onRemove(item.id)}>🗑</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {!empty && <Recommendations lines={lines} menu={menu} onAdd={onAdd} />}

      <div className="mx-4 mt-4 rounded-2xl bg-white p-4">
        <label htmlFor="nama" className="text-sm font-semibold">Nama pemesan</label>
        <input id="nama" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Contoh: Budi / Meja 4"
          className="mt-2 w-full rounded-lg border px-3 py-2 text-sm" />
        {nameError && <p role="alert" className="mt-1 text-xs text-red-700">{nameError}</p>}
      </div>
      <div className="mx-4 mt-4 flex justify-between text-sm font-semibold"><span>Total</span><span>{rupiah(total)}</span></div>
      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-xl bg-cream p-4">
        <button disabled={empty} onClick={onNext} className="w-full rounded-xl bg-maroon py-3 text-sm font-medium text-white disabled:opacity-50">Lanjutkan pesanan</button>
      </div>
    </div>
  )
}
