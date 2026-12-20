import { useEffect, useMemo, useReducer, useState } from 'react'
import { CATEGORIES } from './data/menu'
import { cartReducer, calcTotal, countItems, validateCart, toOrderPayload } from './lib/cart'
import { getMenus, createOrder } from './lib/api'
import { loadOrders, saveOrder } from './lib/history'
import MenuCard from './components/MenuCard'
import BottomNav from './components/BottomNav'
import CartPage from './components/CartPage'
import PaymentPage from './components/PaymentPage'
import OrderPage from './components/OrderPage'
import HistoryPage from './components/HistoryPage'
import ChatWidget from './components/ChatWidget'

export default function App() {
  const [menu, setMenu] = useState([])
  const [loading, setLoading] = useState(true)
  const [cart, dispatch] = useReducer(cartReducer, {})
  const [category, setCategory] = useState('Semua')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState('menu') // menu | history | cart | pay | order
  const [name, setName] = useState('')
  const [nameError, setNameError] = useState('')
  const [method, setMethod] = useState('qris')
  const [orderType, setOrderType] = useState('dine_in') // dine_in | takeaway
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState(null)
  const [order, setOrder] = useState(null)
  const [orders, setOrders] = useState(loadOrders)

  useEffect(() => { getMenus().then(({ menu }) => { setMenu(menu); setLoading(false) }) }, [])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2500)
    return () => clearTimeout(t)
  }, [toast])

  const filtered = useMemo(
    () => menu.filter((m) => (category === 'Semua' || m.category === category) && m.name.toLowerCase().includes(query.trim().toLowerCase())),
    [menu, category, query]
  )
  const total = calcTotal(cart, menu)
  const count = countItems(cart)
  const lines = Object.entries(cart).map(([id, qty]) => ({ item: menu.find((m) => m.id === Number(id)), qty })).filter((l) => l.item)
  const upsert = (o) => setOrders(saveOrder(o))

  function goPay() {
    const err = validateCart(cart)
    if (err) return setToast({ type: 'err', text: err })
    if (!name.trim()) return setNameError('Isi nama dulu supaya kasir mudah memanggilmu.')
    setNameError('')
    setPage('pay')
  }

  async function submit() {
    setSubmitting(true)
    try {
      const data = await createOrder({ ...toOrderPayload(cart, name), payment_method: method === 'qris' ? 'qris' : 'cash', order_type: orderType })
      const o = {
        id: data.id, code: `#PAD-${String(data.id).padStart(4, '0')}`, queue_number: data.queue_number,
        name: name.trim(), method, orderType, total: data.total ?? total, status: 'pending', createdAt: new Date().toISOString(),
        lines: lines.map(({ item, qty }) => ({ name: item.name, price: item.price, qty, image: item.image })),
      }
      upsert(o); setOrder(o); dispatch({ type: 'clear' }); setPage('order')
    } catch (e) {
      setToast({ type: 'err', text: e.message })
    } finally { setSubmitting(false) }
  }

  const onPaid = (paidAt) => {
    const o = { ...order, status: 'paid', paidAt: paidAt || new Date().toISOString() }
    setOrder(o); upsert(o)
    setToast({ type: 'ok', text: 'Pembayaran dikonfirmasi kasir' })
  }

  const isNav = page === 'menu' || page === 'history'
  const lift = isNav ? (page === 'menu' && count > 0 ? 'bottom-36' : 'bottom-20') : 'bottom-24'
  let content

  if (page === 'cart') {
    content = <CartPage lines={lines} total={total} menu={menu} name={name} setName={setName} nameError={nameError} onBack={() => setPage('menu')}
      onSetQty={(id, qty) => dispatch({ type: 'setQty', id, qty })} onRemove={(id) => dispatch({ type: 'remove', id })}
      onAdd={(id) => dispatch({ type: 'add', id })} onNext={goPay} />
  } else if (page === 'pay') {
    content = <PaymentPage lines={lines} total={total} orderType={orderType} method={method} setMethod={setMethod} onBack={() => setPage('cart')} onConfirm={submit} submitting={submitting} />
  } else if (page === 'order' && order) {
    content = <OrderPage order={order} onPaid={onPaid} onHistory={() => setPage('history')} onMenu={() => setPage('menu')} />
  } else if (page === 'history') {
    content = <HistoryPage orders={orders} onOpen={(o) => { setOrder(o); setPage('order') }} />
  } else {
    content = (
      <div className="h-dvh overflow-y-auto bg-cream pb-40">
        <header className="relative overflow-hidden bg-maroon text-white">
          {/* Foto di kanan, sisi kirinya memudar ke maroon */}
          <img
            src="/img/mie_Ayam.jpg"
            alt=""
            onError={(e) => { e.currentTarget.style.display = 'none' }}
            className="absolute inset-y-0 right-0 h-full w-3/5 object-cover md:w-1/2 [mask-image:linear-gradient(to_right,transparent,black_45%)] [-webkit-mask-image:linear-gradient(to_right,transparent,black_45%)]"
          />
          {/* Blur tipis di sisi kiri foto */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 right-0 w-3/5 backdrop-blur-sm md:w-1/2 [mask-image:linear-gradient(to_right,black,transparent_55%)] [-webkit-mask-image:linear-gradient(to_right,black,transparent_55%)]"
          />
          <div className="relative mx-auto max-w-5xl px-4 pb-8 pt-5 md:py-12">
            <div className="flex items-center gap-2">
              <img src="/img/logo_mie_ayam.jpg" alt="Logo" className="h-9 w-9 rounded-lg object-cover md:h-12 md:w-12" />
              <span className="text-xs font-bold tracking-wide text-amber-200 md:text-sm">MIE AYAM PADDOCK</span>
            </div>
            <h1 className="mt-4 max-w-[55%] text-3xl font-extrabold leading-tight md:text-5xl">Mau makan apa hari ini?</h1>
          </div>
        </header>
        <div className="relative z-10 mx-auto -mt-4 max-w-5xl px-4">
          <div className="rounded-2xl border border-[#ecd9c4] bg-white p-3 shadow-sm md:flex md:items-center md:justify-between md:gap-6 md:p-4">
            <p className="text-sm font-semibold md:text-base">Jenis pesanan</p>
            <div className="mt-2 flex gap-2 md:mt-0 md:w-1/2 lg:w-2/5" role="radiogroup">
              {[['dine_in', '🍽', 'Makan di tempat'], ['takeaway', '🛍', 'Bawa pulang']].map(([id, icon, label]) => (
                <button key={id} role="radio" aria-checked={orderType === id} onClick={() => setOrderType(id)}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-medium ${orderType === id ? 'border-maroon bg-[#f7e4df] text-maroon' : 'border-[#ecd9c4] text-neutral-600'}`}>
                  <span aria-hidden>{icon}</span>{label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="sticky top-0 z-10 bg-cream">
          <div className="mx-auto max-w-5xl px-4 pb-2 pt-3 md:flex md:items-center md:gap-4">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari menu favoritmu..."
              className="w-full rounded-xl border border-[#ecd9c4] bg-white px-4 py-2.5 text-sm md:w-80 md:shrink-0 md:py-3 lg:w-96"
            />
            <div className="mt-3 flex gap-2 overflow-x-auto md:mt-0">
              {CATEGORIES.map((c) => (
                <button key={c} onClick={() => setCategory(c)} className={`shrink-0 rounded-full border px-4 py-1.5 text-sm ${category === c ? 'border-maroon bg-maroon text-white' : 'border-[#ecd9c4] bg-white'}`}>{c}</button>
              ))}
            </div>
          </div>
        </div>
        <div className="mx-auto max-w-5xl px-4 pt-2">
          <div className="mb-2 flex items-end justify-between"><h2 className="text-xl font-extrabold">Daftar menu</h2><span className="text-sm text-neutral-500">{filtered.length} pilihan</span></div>
          {loading ? <p className="p-8 text-center text-sm text-neutral-500">Memuat menu...</p>
            : filtered.length === 0 ? <p className="p-8 text-center text-sm text-neutral-500">Menu tidak ditemukan.</p>
            : <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">{filtered.map((m) => (
                <MenuCard key={m.id} item={m} qty={cart[m.id]} onAdd={(id) => dispatch({ type: 'add', id })} onSetQty={(id, qty) => dispatch({ type: 'setQty', id, qty })} />
              ))}</div>}
        </div>
      </div>
    )
  }

  return (
    <>
      {content}
      {isNav && <BottomNav page={page} count={count} total={total} onCart={() => setPage('cart')} onNav={setPage} />}
      <ChatWidget lift={lift} />
      {toast && (
        <div role="status" className={`fixed left-1/2 top-4 z-[60] -translate-x-1/2 rounded-lg px-4 py-2 text-sm text-white shadow ${toast.type === 'ok' ? 'bg-green-700' : 'bg-red-700'}`}>{toast.text}</div>
      )}
    </>
  )
}
