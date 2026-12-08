import { useState } from 'react'
import { rupiah } from '../lib/format'

export default function CartPage({ lines, total, onBack, onSetQty, onRemove, onSubmit, submitting }) {
  const [name, setName] = useState('')
  const empty = lines.length === 0
  return (
    <div className="mx-auto min-h-screen max-w-md bg-white pb-28">
      <div className="flex items-center gap-3 border-b px-4 py-3">
        <button aria-label="Kembali" onClick={onBack}>←</button>
        <h2 className="font-semibold">Keranjang Pesanan</h2>
      </div>
      {empty ? (
        <p className="p-10 text-center text-sm text-neutral-500">Keranjang masih kosong.</p>
      ) : (
        <ul className="divide-y px-4">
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
      <div className="px-4 pt-4">
        <label className="text-xs text-neutral-600">Nama / nomor meja (opsional)</label>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40}
          className="mt-1 w-full rounded-lg border px-3 py-2 text-sm" placeholder="Contoh: Meja 4" />
        <div className="mt-4 flex justify-between border-t pt-3 text-sm font-semibold">
          <span>Total</span><span>{rupiah(total)}</span>
        </div>
      </div>
      <div className="fixed inset-x-0 bottom-0 mx-auto max-w-md bg-white p-4">
        <button disabled={empty || submitting} onClick={() => onSubmit(name)}
          className="w-full rounded-lg bg-maroon py-3 text-sm font-medium text-white disabled:opacity-50">
          {submitting ? 'Mengirim...' : 'Lanjutkan Pesanan'}
        </button>
      </div>
    </div>
  )
}
