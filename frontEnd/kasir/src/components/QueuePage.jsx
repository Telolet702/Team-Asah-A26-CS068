import { logout } from '../lib/api'
import { jam, orderTitle, ORDER_TYPES } from '../lib/format'
import Icon from './Icon'
import OrderCard from './OrderCard'

// Halaman utama kasir di HP. Di layar lebar hanya tampil saat antrean kosong.
export default function QueuePage({ queue, images, connected, onSelect }) {
  return (
    <main className="min-h-0 flex-1 overflow-y-auto">
      <div className="relative h-40 bg-maroon text-white md:hidden">
        <img src="/img/mie_Ayam.jpg" alt="" className="absolute right-0 top-0 h-40 w-48 object-cover" />
        <svg viewBox="0 0 192 160" preserveAspectRatio="none" aria-hidden="true" className="absolute right-0 top-0 h-40 w-48">
          <defs>
            <linearGradient id="hero">
              <stop offset="0" stopColor="#601819" />
              <stop offset="1" stopColor="#601819" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="192" height="160" fill="url(#hero)" />
        </svg>
        <div className="absolute inset-0 p-4">
          <div className="flex items-center gap-2">
            <img src="/img/logo_mie_ayam.jpg" alt="" className="h-10 w-10" />
            <p className="text-xs font-bold tracking-wide text-sun">KASIR PADDOCK</p>
          </div>
          <button
            onClick={logout}
            className="absolute right-4 top-4 flex min-h-11 items-center gap-2 rounded-xl bg-maroon px-3 text-sm font-semibold"
          >
            <Icon name="logout" /> Keluar
          </button>
          <h1 className="mt-3 w-52 text-2xl font-bold leading-tight">Pesanan yang perlu dilayani</h1>
        </div>
      </div>

      <div className="px-4 py-4 md:p-6">
        {queue.length > 0 ? (
          <>
            <div className="flex items-center justify-between gap-3">
              <p className="text-lg font-bold">Antrean</p>
              <span className="chip bg-blush text-maroon-light">{queue.length} pesanan</span>
            </div>
            <ul className="mt-3 space-y-3">
              {queue.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  images={images}
                  heading={`#${order.queue_number} ${orderTitle(order)}`}
                  time={`Masuk ${jam(order.created_at)}`}
                  chip={<span className="chip bg-blush text-maroon-light">Belum dibayar</span>}
                  detail={ORDER_TYPES[order.order_type]}
                  totalLabel="Total"
                >
                  <button
                    className="btn-primary mt-3"
                    aria-label={`Proses pesanan ${order.queue_number} ${orderTitle(order)}`}
                    onClick={() => onSelect(order)}
                  >
                    <Icon name="next" /> Proses pesanan
                  </button>
                </OrderCard>
              ))}
            </ul>
          </>
        ) : (
          <div className="card mx-auto max-w-md py-10 text-center md:mt-16">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blush text-maroon-light">
              <Icon name="queue" className="h-6 w-6" />
            </span>
            <p className="mt-4 font-bold">{connected ? 'Belum ada pesanan' : 'Memuat antrean...'}</p>
            {connected && <p className="mt-1 text-sm text-muted">Pesanan baru akan muncul di sini.</p>}
          </div>
        )}
      </div>
    </main>
  )
}
