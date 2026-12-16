import { rupiah } from '../lib/format'

export default function BottomNav({ page, count, total, onCart, onNav }) {
  const tab = (id, icon, label) => (
    <button onClick={() => onNav(id)} className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-medium ${page === id ? 'bg-[#f7e4df] text-maroon' : 'text-neutral-600'}`}>
      <span aria-hidden>{icon}</span>{label}
    </button>
  )
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-md border-t md:max-w-xl md:rounded-t-2xl md:border-x md:shadow-lg border-[#ecd9c4] bg-cream px-3 pb-3 pt-2">
      {page === 'menu' && count > 0 && (
        <button onClick={onCart} className="mb-2 flex w-full items-center justify-between rounded-2xl bg-maroon px-4 py-3 text-left text-white shadow-lg">
          <span>
            <span className="block text-sm font-semibold">{count} item · {rupiah(total)}</span>
            <span className="block text-xs text-white/80">Lihat keranjang</span>
          </span>
          <span aria-hidden>→</span>
        </button>
      )}
      <div className="flex gap-2">{tab('menu', '▦', 'Menu')}{tab('history', '🕘', 'Riwayat')}</div>
    </div>
  )
}
