import { useEffect, useRef, useState } from 'react'
import { sendChat } from '../lib/api'

const SAPAAN = 'Halo! Tanya rekap penjualan hari ini, menu terlaris, atau harga menu.'
const SARAN = ['Omzet hari ini berapa?', 'Menu terlaris hari ini', 'Berapa transaksi hari ini?']

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [msgs, setMsgs] = useState([{ role: 'bot', text: SAPAAN }])
  const end = useRef(null)

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth' })
  }, [msgs, open])

  async function kirim(text) {
    if (!text || busy) return
    setInput('')
    setMsgs((m) => [...m, { role: 'me', text }])
    setBusy(true)
    try {
      const reply = await sendChat(text)
      setMsgs((m) => [...m, { role: 'bot', text: reply }])
    } catch (err) {
      setMsgs((m) => [...m, { role: 'bot', text: err.message, error: true }])
    } finally {
      setBusy(false)
    }
  }

  const submit = (e) => {
    e.preventDefault()
    kirim(input.trim())
  }

  // Hanya saran yang belum pernah ditanyakan yang ditampilkan.
  const saranTersisa = SARAN.filter((s) => !msgs.some((m) => m.role === 'me' && m.text === s))

  return (
    <>
      <button
        aria-label="Buka asisten kasir"
        onClick={() => setOpen(true)}
        className="fixed bottom-20 right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-maroon text-2xl shadow-lg ring-4 ring-white md:bottom-6 md:right-6"
      >
        🤖
      </button>

      {open && (
        <div className="fixed inset-x-0 bottom-0 z-50 mx-auto flex h-[70dvh] max-w-md flex-col rounded-t-2xl bg-white shadow-2xl md:inset-x-auto md:bottom-6 md:right-6 md:mx-0 md:h-[32rem] md:w-96 md:rounded-2xl">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <div>
              <p className="font-bold">Asisten Kasir</p>
              <p className="text-xs text-muted">Rekap penjualan &amp; menu</p>
            </div>
            <button aria-label="Tutup" onClick={() => setOpen(false)} className="px-2 text-lg">
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto p-4">
            {msgs.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'me' ? 'justify-end' : ''}`}>
                <p
                  className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${
                    m.role === 'me' ? 'bg-maroon text-white' : m.error ? 'bg-red-50 text-red-800' : 'bg-blush'
                  }`}
                >
                  {m.text}
                </p>
              </div>
            ))}
            {busy && <p className="text-xs text-muted">Asisten sedang mengetik...</p>}
            {!busy && saranTersisa.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {saranTersisa.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => kirim(s)}
                    className="rounded-full border border-line px-3 py-1 text-xs text-maroon-light"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div ref={end} />
          </div>

          <form onSubmit={submit} className="flex gap-2 border-t p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={300}
              placeholder="Tulis pertanyaan..."
              className="flex-1 rounded-lg border border-line px-3 py-2 text-sm"
            />
            <button
              disabled={busy || !input.trim()}
              className="rounded-lg bg-maroon px-4 text-sm font-medium text-white disabled:opacity-50"
            >
              Kirim
            </button>
          </form>
        </div>
      )}
    </>
  )
}
