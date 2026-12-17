import { useEffect, useState } from 'react'
import SubHeader from './SubHeader'
import { getOrder } from '../lib/api'
import { rupiah, fmtDate, methodLabel, typeLabel } from '../lib/format'

const Row = ({ k, v, bold }) => (
  <div className="flex justify-between py-1 text-sm"><span className="text-neutral-500">{k}</span><span className={bold ? 'font-bold text-maroon' : 'font-semibold'}>{v}</span></div>
)

export default function OrderPage({ order, onPaid, onHistory, onMenu }) {
  const [stale, setStale] = useState(false)
  const paid = order.status === 'paid'

  useEffect(() => {
    if (paid) return
    let alive = true
    const tick = async () => {
      try {
        const o = await getOrder(order.id)
        if (!alive) return
        setStale(false)
        if (o.status === 'paid') onPaid(o.paid_at)
      } catch { if (alive) setStale(true) }
    }
    tick()
    const t = setInterval(tick, 5000)
    return () => { alive = false; clearInterval(t) }
  }, [order.id, paid]) // eslint-disable-line

  return (
    <div className="mx-auto min-h-dvh max-w-xl bg-cream pb-10">
      <SubHeader title="Status pesanan" onBack={onMenu} />
      <div className="space-y-3 p-4">
        {paid ? (
          <div className="rounded-2xl bg-[#e3f1e6] p-6 text-center text-green-900">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-white text-2xl">✓</div>
            <p className="mt-2 text-[10px] font-bold tracking-widest">LUNAS</p>
            <h1 className="text-2xl font-extrabold">Pembayaran berhasil!</h1>
            <p className="text-sm">Pesanan dicatat dalam riwayat pembelian.</p>
          </div>
        ) : (
          <div className="rounded-2xl bg-[#f7e4df] p-6 text-center text-maroon">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-white text-2xl">🍜</div>
            <p className="mt-2 text-[10px] font-bold tracking-widest">SEDANG DIPROSES</p>
            <h1 className="text-2xl font-extrabold">Pesananmu sedang disiapkan</h1>
            <p className="text-sm">{order.orderType === 'takeaway' ? 'Pesananmu sedang dibuat. Bayar di kasir lalu ambil pesananmu.' : 'Selamat menikmati! Bayar di kasir setelah selesai makan.'} Halaman ini berubah otomatis saat kasir menandai lunas.</p>
            {stale && <p role="status" className="mt-2 text-xs text-red-700">Gagal memperbarui. Mencoba lagi...</p>}
          </div>
        )}
        <div className="rounded-2xl border border-[#ecd9c4] bg-white p-4">
          <h2 className="mb-1 font-bold">{paid ? 'Bukti pembayaran' : 'Detail pesanan'}</h2>
          <Row k="No. pesanan" v={order.code} />
          <Row k="Atas nama" v={order.name} />
          {order.orderType && <Row k="Jenis pesanan" v={typeLabel(order.orderType)} />}
          <Row k="Waktu" v={fmtDate(paid && order.paidAt ? order.paidAt : order.createdAt)} />
          <Row k="Metode" v={methodLabel(order.method)} />
          <div className="mt-1 border-t pt-1"><Row k={paid ? 'Total dibayar' : 'Total'} v={rupiah(order.total)} bold /></div>
        </div>
        <div className="rounded-2xl border border-[#ecd9c4] bg-white p-4">
          <h2 className="mb-1 font-bold">Isi pesanan</h2>
          {order.lines.map((l, i) => <Row key={i} k={`${l.qty}× ${l.name}`} v={rupiah(l.price * l.qty)} />)}
        </div>
        <button onClick={onHistory} className="w-full rounded-xl bg-maroon py-3 text-sm font-semibold text-white">Lihat riwayat pembelian</button>
        <button onClick={onMenu} className="w-full rounded-xl bg-[#f7e4df] py-3 text-sm font-semibold text-maroon">Kembali ke menu</button>
      </div>
    </div>
  )
}
