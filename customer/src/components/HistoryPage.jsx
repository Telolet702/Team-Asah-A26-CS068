import { rupiah, fmtDate, methodLabel, typeLabel } from '../lib/format'

export default function HistoryPage({ orders, onOpen }) {
  return (
    <div className="mx-auto h-dvh max-w-3xl overflow-y-auto bg-cream px-4 pb-40 pt-6">
      <h1 className="text-3xl font-extrabold">Riwayat pembelian</h1>
      <p className="text-sm text-neutral-600">Cek pesanan dan pembayaran sebelumnya di perangkat ini.</p>
      {orders.length === 0 && <p className="p-10 text-center text-sm text-neutral-500">Belum ada pesanan.</p>}
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {orders.map((o) => (
          <div key={o.id} className="rounded-2xl border border-[#ecd9c4] bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="font-bold">{o.code}</p>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${o.status === 'paid' ? 'bg-[#e3f1e6] text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                {o.status === 'paid' ? 'Lunas' : 'Diproses'}
              </span>
            </div>
            <p className="text-xs text-neutral-500">{fmtDate(o.createdAt)}</p>
            <div className="mt-2 flex items-center gap-2 border-t pt-2">
              {o.lines.slice(0, 2).map((l, i) => l.image && <img key={i} src={l.image} alt="" className="h-9 w-9 rounded-lg object-cover" onError={(e) => { e.currentTarget.style.display = 'none' }} />)}
              <div className="text-sm"><p className="font-medium">{o.lines.map((l) => `${l.qty}× ${l.name}`).join(', ')}</p><p className="text-xs text-neutral-500">{[typeLabel(o.orderType), methodLabel(o.method)].filter(Boolean).join(' · ')}</p></div>
            </div>
            <div className="mt-2 flex items-center justify-between border-t pt-2">
              <span className="text-sm font-semibold">Total</span><span className="font-bold text-maroon">{rupiah(o.total)}</span>
            </div>
            <button onClick={() => onOpen(o)} className="mt-2 w-full rounded-lg border border-maroon py-2 text-sm font-semibold text-maroon">
              {o.status === 'paid' ? 'Lihat bukti bayar' : 'Lihat status'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
