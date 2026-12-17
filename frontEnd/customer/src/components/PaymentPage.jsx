import SubHeader from './SubHeader'
import { rupiah, typeLabel } from '../lib/format'

const OPTIONS = [
  { id: 'qris', icon: '▣', title: 'QRIS', desc: 'Bayar dengan dompet digital atau m-banking' },
  { id: 'cashier', icon: '💵', title: 'Bayar di kasir', desc: 'Bayar saat mengambil pesanan' },
]

export default function PaymentPage({ lines, total, orderType, method, setMethod, onBack, onConfirm, submitting }) {
  const count = lines.reduce((s, l) => s + l.qty, 0)
  return (
    <div className="mx-auto min-h-dvh max-w-xl bg-cream pb-28">
      <SubHeader title="Pembayaran" onBack={onBack} />
      <div className="px-4 pt-4">
        <p className="text-xs font-bold tracking-widest text-maroon">LANGKAH 02 / 02</p>
        <h1 className="text-2xl font-extrabold">Pilih cara bayar</h1>
        <p className="text-sm text-neutral-600">Cek total dan metode untuk pesananmu.</p>
        <div className="mt-4 rounded-2xl bg-maroon p-5 text-white">
          <div className="flex items-center justify-between text-sm"><span>Total pembayaran</span><span className="rounded-full bg-amber-200 px-2 py-0.5 text-xs font-semibold text-maroon">{count} item</span></div>
          <p className="mt-2 text-3xl font-extrabold">{rupiah(total)}</p>
          <p className="mt-2 text-xs text-white/80">{lines.map((l) => `${l.qty}× ${l.item.name}`).join(' · ')}</p>
          <p className="mt-1 text-xs font-semibold text-amber-200">{typeLabel(orderType)}</p>
        </div>
        <h2 className="mt-5 font-bold">Metode pembayaran</h2>
        <div className="mt-2 space-y-2" role="radiogroup">
          {OPTIONS.map((o) => (
            <button key={o.id} role="radio" aria-checked={method === o.id} onClick={() => setMethod(o.id)}
              className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left ${method === o.id ? 'border-maroon bg-[#f7e4df]' : 'border-[#ecd9c4] bg-white'}`}>
              <span className="grid h-10 w-10 place-items-center rounded-full bg-cream" aria-hidden>{o.icon}</span>
              <span className="flex-1"><span className="block text-sm font-semibold">{o.title}</span><span className="block text-xs text-neutral-600">{o.desc}</span></span>
              <span className={`h-5 w-5 rounded-full border-2 ${method === o.id ? 'border-maroon bg-maroon ring-2 ring-inset ring-white' : 'border-neutral-400'}`} />
            </button>
          ))}
        </div>
        <p className="mt-3 rounded-2xl border border-[#ecd9c4] bg-white p-3 text-xs text-neutral-600">
          ⓘ {orderType === 'takeaway' ? 'Pesanan dibuat dulu, lalu bayar di kasir saat mengambil pesananmu.' : 'Kamu makan dulu, bayar belakangan.'} Kasir akan menandai pesananmu lunas.
        </p>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-xl bg-cream p-4">
        <button disabled={submitting} onClick={onConfirm} className="w-full rounded-xl bg-maroon py-3.5 text-sm font-semibold text-white disabled:opacity-60">
          {submitting ? 'Mengirim...' : `→ Kirim pesanan ${rupiah(total)}`}
        </button>
      </div>
    </div>
  )
}
