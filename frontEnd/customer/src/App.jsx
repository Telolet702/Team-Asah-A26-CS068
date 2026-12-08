import { useEffect, useMemo, useReducer, useState } from 'react'
import { CATEGORIES } from './data/menu'
import { cartReducer, calcTotal, countItems, validateCart, toOrderPayload } from './lib/cart'
import { getMenus, createOrder } from './lib/api'
import MenuCard from './components/MenuCard'
import CartBar from './components/CartBar'
import CartPage from './components/CartPage'
import QueuePage from './components/QueuePage'

export default function App() {
  const [menu, setMenu] = useState([])
  const [loading, setLoading] = useState(true)
  const [cart, dispatch] = useReducer(cartReducer, {})
  const [category, setCategory] = useState('Semua')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState('menu') // menu | cart | success
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState(null) // { type: 'ok' | 'err', text }
  const [result, setResult] = useState(null)

  useEffect(() => {
    getMenus().then(({ menu }) => {
      setMenu(menu)
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2500)
    return () => clearTimeout(t)
  }, [toast])

  const filtered = useMemo(
    () =>
      menu.filter(
        (m) =>
          (category === 'Semua' || m.category === category) &&
          m.name.toLowerCase().includes(query.trim().toLowerCase())
      ),
    [menu, category, query]
  )
  const total = calcTotal(cart, menu)
  const count = countItems(cart)
  const lines = Object.entries(cart)
    .map(([id, qty]) => ({ item: menu.find((m) => m.id === Number(id)), qty }))
    .filter((l) => l.item)

  async function submit(customerName) {
    const err = validateCart(cart)
    if (err) return setToast({ type: 'err', text: err })
    setSubmitting(true)
    try {
      const data = await createOrder(toOrderPayload(cart, customerName))
      setResult({ ...data, total: data.total ?? total, lines })
      dispatch({ type: 'clear' })
      setPage('success')
      setToast({ type: 'ok', text: 'Pesanan terkirim' })
    } catch (e) {
      setToast({ type: 'err', text: e.message })
    } finally {
      setSubmitting(false)
    }
  }

  let content

  if (page === 'cart') {
    content = (
      <CartPage
        lines={lines}
        total={total}
        submitting={submitting}
        onBack={() => setPage('menu')}
        onSetQty={(id, qty) => dispatch({ type: 'setQty', id, qty })}
        onRemove={(id) => dispatch({ type: 'remove', id })}
        onSubmit={submit}
      />
    )
  } else if (page === 'success' && result) {
    content = <QueuePage order={result} onNewOrder={() => setPage('menu')} />
  } else {
    content = (
      <div className="pb-24">
        <header className="bg-maroon text-white">
          <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-4 sm:py-6">
            <img
              src="/img/logo_mie_ayam.jpg"
              alt="Logo Mie Ayam Paddock"
              className="h-16 w-16 shrink-0 rounded-2xl object-cover ring-2 ring-white/20 sm:h-20 sm:w-20"
            />
            <div>
              <h1 className="sr-only">Mie Ayam Paddock</h1>
              <p className="text-lg font-bold leading-tight sm:text-2xl">Selamat datang!</p>
              <p className="text-xs text-white/80 sm:text-sm">Yuk, pilih menu favoritmu.</p>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-5xl px-3 pt-4 sm:px-4">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari menu favoritmu..."
            className="w-full rounded-lg border bg-white px-3 py-2 text-sm sm:max-w-md"
          />
          <p className="mt-4 text-sm font-semibold">Kategori Menu</p>
          <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`shrink-0 rounded-full border px-4 py-1.5 text-xs sm:text-sm ${
                  category === c ? 'bg-maroon text-white' : 'bg-white'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {loading ? (
            <p className="p-8 text-center text-sm text-neutral-500">Memuat menu...</p>
          ) : filtered.length === 0 ? (
            <p className="p-8 text-center text-sm text-neutral-500">Menu tidak ditemukan.</p>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {filtered.map((m) => (
                <MenuCard
                  key={m.id}
                  item={m}
                  qty={cart[m.id]}
                  onAdd={(id) => dispatch({ type: 'add', id })}
                  onSetQty={(id, qty) => dispatch({ type: 'setQty', id, qty })}
                />
              ))}
            </div>
          )}
        </div>

        <CartBar count={count} total={total} onOpen={() => setPage('cart')} />
      </div>
    )
  }

  return (
    <>
      {content}
      {toast && (
        <div
          role="status"
          className={`fixed left-1/2 top-4 -translate-x-1/2 rounded-lg px-4 py-2 text-sm text-white shadow ${
            toast.type === 'ok' ? 'bg-green-700' : 'bg-red-700'
          }`}
        >
          {toast.text}
        </div>
      )}
    </>
  )
}