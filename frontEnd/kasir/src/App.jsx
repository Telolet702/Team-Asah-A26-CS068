import { useEffect, useState } from 'react'
import { getMenus, logout } from './lib/api'
import { useSession } from './lib/session'
import { useQueue } from './lib/useQueue'
import { useWide } from './lib/useWide'
import ChatWidget from './components/ChatWidget'
import DashboardPage from './components/DashboardPage'
import HistoryPage from './components/HistoryPage'
import Icon from './components/Icon'
import LoginPage from './components/LoginPage'
import OrderPanel from './components/OrderPanel'
import QueuePage from './components/QueuePage'
import QueueStrip from './components/QueueStrip'

const VIEWS = { queue: 'Antrean', history: 'Riwayat', dashboard: 'Dashboard' } // kunci sama dengan nama ikon

export default function App() {
  const session = useSession()
  // key: ganti sesi berarti mulai dari awal, tanpa sisa data kasir sebelumnya.
  return session ? <Kasir key={session.token} cashier={session.cashier} /> : <LoginPage />
}

function Kasir({ cashier }) {
  const [view, setView] = useState('queue')
  const [images, setImages] = useState({}) // { [menuId]: lokasi gambar }
  const [menus, setMenus] = useState([]) // daftar menu lengkap, untuk menambah item ke pesanan
  const [selected, setSelected] = useState(null)
  const { queue, error, refresh, remove } = useQueue()
  const wide = useWide()
  const connected = queue !== null

  useEffect(() => {
    if (!connected) return
    // Tanpa gambar kasir tetap bisa bekerja, jadi kegagalan di sini tidak perlu ditampilkan.
    getMenus()
      .then((daftar) => {
        setMenus(daftar)
        setImages(Object.fromEntries(daftar.map((m) => [m.id, m.image])))
      })
      .catch(() => {})
  }, [connected])

  // Di layar lebar pesanan terdepan langsung terbuka. Di HP kasir memilih dari daftar antrean.
  useEffect(() => {
    if (wide && !selected && queue?.length) setSelected(queue[0])
  }, [wide, selected, queue])

  const next = queue?.find((o) => o.id !== selected?.id) ?? null

  function handleChange(order) {
    if (order.status === 'paid') remove(order.id)
    refresh()
  }

  return (
    <div className="flex h-dvh flex-col md:flex-row">
      <aside className="hidden w-32 shrink-0 flex-col items-center bg-maroon px-2 py-4 text-white md:flex">
        <img src="/img/logo_mie_ayam.jpg" alt="Mie Ayam Paddock" className="h-24 w-24" />
        <Nav view={view} onChange={setView} className="mt-4 flex w-full flex-col gap-2" idle="text-white hover:bg-white/10" />
        <div className="mt-auto w-full pt-4 text-center">
          <p className="truncate text-xs text-white/80" title={cashier.name}>{cashier.name}</p>
          <button
            onClick={logout}
            className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold hover:bg-white/10"
          >
            <Icon name="logout" /> Keluar
          </button>
        </div>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {error && (
          <p role="alert" className="bg-sun px-4 py-2 text-center text-sm text-maroon">
            {error}
          </p>
        )}
        {/* Disembunyikan, bukan dilepas, agar pembayaran yang sedang diisi tidak hilang saat membuka riwayat. */}
        <div className={view === 'queue' ? 'contents' : 'hidden'}>
          {selected ? (
            <OrderPanel
              key={selected.id}
              initialOrder={selected}
              images={images}
              menus={menus}
              hasNext={next !== null}
              onChange={handleChange}
              onNext={() => setSelected(next)}
              onClose={() => setSelected(null)}
            />
          ) : (
            <QueuePage queue={queue ?? []} images={images} connected={connected} onSelect={setSelected} />
          )}
          <QueueStrip queue={queue ?? []} selectedId={selected?.id} onSelect={setSelected} />
        </div>
        {view === 'history' && <HistoryPage images={images} />}
        {view === 'dashboard' && <DashboardPage images={images} />}
      </div>

      {/* Navigasi HP, disembunyikan selama kasir melayani satu pesanan. */}
      {(view !== 'queue' || !selected) && (
        <Nav
          view={view}
          onChange={setView}
          className="grid shrink-0 grid-cols-3 gap-2 border-t border-line bg-white px-4 py-2 md:hidden"
          idle="text-muted"
        />
      )}

      <ChatWidget />
    </div>
  )
}

function Nav({ view, onChange, className, idle }) {
  return (
    <nav className={className}>
      {Object.entries(VIEWS).map(([key, label]) => (
        <button
          key={key}
          onClick={() => onChange(key)}
          aria-current={view === key ? 'page' : undefined}
          className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-semibold md:min-h-11 md:flex-row md:gap-1.5 md:text-sm ${
            view === key ? 'bg-blush text-maroon-light' : idle
          }`}
        >
          <Icon name={key} /> {label}
        </button>
      ))}
    </nav>
  )
}
