import { rupiah } from '../lib/format'

export default function MenuCard({ item, qty, onAdd, onSetQty }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#ecd9c4] bg-white">
      <div className="flex aspect-[4/3] items-center justify-center bg-neutral-200 text-3xl">
        {item.image ? (
          <img src={item.image} alt={item.name} loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none' }} className="h-full w-full object-cover" />
        ) : '🍜'}
      </div>
      <div className="p-3">
        <p className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold">{item.name}</p>
        <p className="text-sm font-bold text-maroon">{rupiah(item.price)}</p>
        {qty ? (
          <div className="mt-2 flex items-center justify-between rounded-lg bg-[#f7e4df] px-2 py-1.5 text-xs font-medium text-maroon">
            <button aria-label="Kurangi" className="px-2 text-base" onClick={() => onSetQty(item.id, qty - 1)}>−</button>
            <span>✓ {qty} di keranjang</span>
            <button aria-label="Tambah" className="px-2 text-base" onClick={() => onSetQty(item.id, qty + 1)}>+</button>
          </div>
        ) : (
          <button onClick={() => onAdd(item.id)} className="mt-2 w-full rounded-lg border border-maroon py-1.5 text-xs font-medium text-maroon">+ Tambah</button>
        )}
      </div>
    </div>
  )
}
