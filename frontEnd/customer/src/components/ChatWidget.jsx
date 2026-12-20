import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react'
import { useEffect, useRef, useState } from 'react'
import { sendChat } from '../lib/api'

export default function ChatWidget({ lift }) {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [msgs, setMsgs] = useState([{ role: 'bot', text: 'Halo! Tanya apa saja soal menu dan harga Mie Ayam Paddock.' }])
  const end = useRef(null)
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs, open])

  async function send(e) {
    e.preventDefault()
    const text = input.trim()
    if (!text || busy) return
    setInput('')
    setMsgs((m) => [...m, { role: 'me', text }])
    setBusy(true)
    try {
      const reply = await sendChat(text)
      setMsgs((m) => [...m, { role: 'bot', text: reply }])
    } catch (err) {
      setMsgs((m) => [...m, { role: 'bot', text: err.message, error: true }])
    } finally { setBusy(false) }
  }

  return (
    <>
      <div className={`pointer-events-none fixed inset-x-0 z-40 mx-auto flex max-w-5xl justify-end px-4 ${lift}`}>
        <button aria-label="Buka asisten" onClick={() => setOpen(true)} className="pointer-events-auto grid h-14 w-14 place-items-center rounded-full bg-maroon text-2xl shadow-lg ring-4 ring-white">🤖</button>
      </div>
      {/* Dialog Headless UI: fokus terkunci di panel, tombol Esc dan klik di luar menutup chat. */}
      <Dialog open={open} onClose={() => setOpen(false)} className="relative z-50">
        <div className="fixed inset-0 bg-black/20 md:bg-transparent" aria-hidden="true" />
        <DialogPanel className="fixed inset-x-0 bottom-0 mx-auto flex h-[70dvh] max-w-md flex-col rounded-t-2xl md:inset-x-auto md:bottom-6 md:right-6 md:mx-0 md:h-[32rem] md:w-96 md:rounded-2xl bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <DialogTitle className="font-bold">Asisten Paddock</DialogTitle>
            <button aria-label="Tutup" onClick={() => setOpen(false)} className="px-2 text-lg">✕</button>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto p-4">
            {msgs.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'me' ? 'justify-end' : ''}`}>
                <p className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${m.role === 'me' ? 'bg-maroon text-white' : m.error ? 'bg-red-50 text-red-800' : 'bg-[#f7e4df]'}`}>{m.text}</p>
              </div>
            ))}
            {busy && <p className="text-xs text-neutral-500">Asisten sedang mengetik...</p>}
            <div ref={end} />
          </div>
          <form onSubmit={send} className="flex gap-2 border-t p-3">
            <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={300} placeholder="Tulis pertanyaan..." className="flex-1 rounded-lg border px-3 py-2 text-sm" />
            <button disabled={busy || !input.trim()} className="rounded-lg bg-maroon px-4 text-sm font-medium text-white disabled:opacity-50">Kirim</button>
          </form>
        </DialogPanel>
      </Dialog>
    </>
  )
}
