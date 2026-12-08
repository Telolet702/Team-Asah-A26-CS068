import { rupiah } from '../lib/format'

export default function MenuCard({ item, qty, onAdd, onSetQty }) {
  return (
    <div className="rounded-xl bg-white p-2 shadow-sm">
      <div className="flex aspect-square items-center justify-center rounded-lg bg-neutral-200 text-3xl">
        {item.image ? <img src={item.image} alt={item.name} className="h-full w-full rounded-lg object-cover" /> : '🍜'}
      </div>
      <p className="mt-2 line-clamp-2 min-h-[2.5rem] text-sm font-medium">{item.name}</p>
      <p className="text-xs font-semibold">{rupiah(item.price)}</p>
      {qty ? (
        <div className="mt-2 flex items-center justify-between rounded-lg border border-maroon px-2 py-1">
          <button aria-label="Kurangi" className="px-2 text-maroon" onClick={() => onSetQty(item.id, qty - 1)}>−</button>
          <span className="text-sm">{qty}</span>
          <button aria-label="Tambah" className="px-2 text-maroon" onClick={() => onSetQty(item.id, qty + 1)}>+</button>
        </div>
      ) : (
        <button className="mt-2 w-full rounded-lg bg-maroon py-1.5 text-xs font-medium text-white" onClick={() => onAdd(item.id)}>
          + Tambah
        </button>
      )}
    </div>
  )
}
