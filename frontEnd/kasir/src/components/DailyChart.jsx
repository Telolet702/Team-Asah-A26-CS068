import { useState } from 'react'
import { rupiah, rupiahSingkat, tanggal } from '../lib/format'

// Batas atas sumbu yang mudah dibaca: 1, 2, 4, 6, 8, atau 10 kali kelipatan sepuluh.
export function niceMax(value) {
  if (value <= 0) return 100000
  const unit = 10 ** Math.floor(Math.log10(value))
  return [1, 2, 4, 6, 8, 10].find((step) => step * unit >= value) * unit
}

// Grafik batang pendapatan harian. days bisa lebih besar dari jumlah data (sisa bulan berjalan dibiarkan kosong).
export default function DailyChart({ daily, days }) {
  const [active, setActive] = useState(null)
  const max = niceMax(Math.max(...daily.map((d) => d.revenue)))
  const day = daily[active]
  const position = active === null ? 0 : ((active + 0.5) / days) * 100

  function handlePointer(e) {
    const box = e.currentTarget.getBoundingClientRect()
    const index = Math.floor(((e.clientX - box.left) / box.width) * days)
    setActive(index >= 0 && index < daily.length ? index : null)
  }

  function handleKey(e) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (!step) return
    e.preventDefault()
    setActive((i) => Math.min(daily.length - 1, Math.max(0, (i ?? daily.length - 1) + step)))
  }

  return (
    <div className="mt-8 flex gap-2 text-xs text-muted">
      <div className="relative h-48 w-14 shrink-0 tabular-nums" aria-hidden="true">
        {[1, 0.5, 0].map((part) => (
          <span key={part} className="absolute right-0 -translate-y-1/2" style={{ top: `${(1 - part) * 100}%` }}>
            {rupiahSingkat(max * part)}
          </span>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div
          role="group"
          tabIndex={0}
          aria-label="Grafik pendapatan harian. Gunakan panah kiri dan kanan untuk membaca tiap hari."
          className="relative h-48 touch-pan-y"
          onPointerMove={handlePointer}
          onPointerDown={handlePointer}
          onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}
          onFocus={(e) => e.target.matches(':focus-visible') && setActive(daily.length - 1)}
          onBlur={() => setActive(null)}
          onKeyDown={handleKey}
        >
          {[0, 50, 100].map((top) => (
            <div key={top} className="absolute inset-x-0 border-t border-line" style={{ top: `${top}%` }} />
          ))}
          <div className="absolute inset-0 grid items-end" style={{ gridTemplateColumns: `repeat(${days}, minmax(0, 1fr))` }}>
            {daily.map((d, i) => (
              <div key={d.date} className="flex h-full items-end justify-center px-px">
                <div
                  className={`w-full max-w-6 rounded-t bg-maroon-light ${active !== null && active !== i ? 'opacity-40' : ''}`}
                  style={{ height: `${(d.revenue / max) * 100}%`, minHeight: d.revenue > 0 ? 2 : 0 }}
                />
              </div>
            ))}
          </div>
          {day && (
            <div
              role="status"
              className="pointer-events-none absolute -top-7 z-10 whitespace-nowrap rounded-xl border border-line bg-white px-3 py-2 shadow-md"
              style={{ left: `${position}%`, transform: `translateX(-${position}%)` }}
            >
              <p className="text-sm font-bold text-ink">{rupiah(day.revenue)}</p>
              <p>{tanggal(day.date)} · {day.transactions} transaksi</p>
            </div>
          )}
        </div>
        <div className="mt-2 grid" style={{ gridTemplateColumns: `repeat(${days}, minmax(0, 1fr))` }} aria-hidden="true">
          {Array.from({ length: days }, (_, i) => (
            <span key={i} className="flex justify-center whitespace-nowrap tabular-nums">
              {i % 5 === 0 && dayNumber(daily[0].date, i)}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

function dayNumber(start, offset) {
  const date = new Date(start)
  date.setUTCDate(date.getUTCDate() + offset)
  return date.getUTCDate()
}
