import { useEffect, useState } from 'react'
import { getMenus } from './lib/api'
import { useQueue } from './lib/useQueue'
import { useWide } from './lib/useWide'
import HistoryPage from './components/HistoryPage'
import Icon from './components/Icon'
import OrderPanel from './components/OrderPanel'
import QueuePage from './components/QueuePage'
import QueueStrip from './components/QueueStrip'

const VIEWS = { queue: 'Antrean', history: 'Riwayat' } // kunci sama dengan nama ikon

export default function App() {
  const [view, setView] = useState('queue')
  const [images, setImages] = useState({}) // { [menuId]: lokasi gambar }
  const [selected, setSelected] = useState(null)
  const { queue, error, refresh, remove } = useQueue()
  const wide = useWide()
  const connected = queue !== null

  useEffect(() => {
    if (!connected) return
    // Tanpa gambar kasir tetap bisa bekerja, jadi kegagalan di sini tidak perlu ditampilkan.
    getMenus()
      .then((menus) => setImages(Object.fromEntries(menus.map((m) => [m.id, m.image]))))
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
      </div>

      {/* Navigasi HP, disembunyikan selama kasir melayani satu pesanan. */}
      {(view === 'history' || !selected) && (
        <Nav
          view={view}
          onChange={setView}
          className="grid shrink-0 grid-cols-2 gap-2 border-t border-line bg-white px-4 py-2 md:hidden"
          idle="text-muted"
        />
      )}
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
          className={`flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold ${
            view === key ? 'bg-blush text-maroon-light' : idle
          }`}
        >
          <Icon name={key} /> {label}
        </button>
      ))}
    </nav>
  )
}
