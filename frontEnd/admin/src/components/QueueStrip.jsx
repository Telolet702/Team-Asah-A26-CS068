import { jam, orderTitle, rupiah } from '../lib/format'

// Bar antrean di layar lebar.
export default function QueueStrip({ queue, selectedId, onSelect }) {
  return (
    <footer className="hidden shrink-0 bg-maroon px-6 py-3 text-white md:block">
      <h2 className="text-sm font-semibold">Antrean ({queue.length})</h2>
      <ul className="mt-2 flex gap-2 overflow-x-auto pb-1">
        {queue.length === 0 && <li className="py-4 text-sm text-white/80">Tidak ada pesanan menunggu.</li>}
        {queue.map((order) => (
          <li key={order.id} className="shrink-0">
            <button
              onClick={() => onSelect(order)}
              aria-pressed={order.id === selectedId}
              className={`flex w-48 items-center gap-3 rounded-xl px-3 py-2 text-left ${
                order.id === selectedId ? 'bg-cream text-ink' : 'bg-white/10 hover:bg-white/20'
              }`}
            >
              <span className={`text-2xl font-bold ${order.id === selectedId ? 'text-maroon-light' : ''}`}>{order.queue_number}</span>
              <span className="min-w-0 text-xs">
                <span className="block truncate text-sm font-semibold">{orderTitle(order)}</span>
                {rupiah(order.total)} · {jam(order.created_at)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </footer>
  )
}
