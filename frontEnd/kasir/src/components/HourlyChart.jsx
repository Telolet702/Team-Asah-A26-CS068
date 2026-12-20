import { useState } from 'react'
import { rupiah, rupiahSingkat } from '../lib/format'
import { niceMax } from './DailyChart'

// Rentang jam yang selalu tampil, walaupun belum ada penjualan (perkiraan jam buka warung).
const OPEN_HOUR = 8
const CLOSE_HOUR = 20

const jamLabel = (hour) => `${String(hour).padStart(2, '0')}.00`

// Grafik garis pendapatan per jam untuk satu hari. hourly: 24 baris { hour, revenue, transactions }.
export default function HourlyChart({ hourly }) {
  const [active, setActive] = useState(null)

  const sold = hourly.filter((h) => h.transactions > 0).map((h) => h.hour)
  const first = Math.min(OPEN_HOUR, ...sold)
  const last = Math.max(CLOSE_HOUR, ...sold)
  const hours = hourly.slice(first, last + 1)
  const max = niceMax(Math.max(...hours.map((h) => h.revenue)))

  const x = (i) => ((i + 0.5) / hours.length) * 100
  const y = (revenue) => 100 - (revenue / max) * 100
  const line = hours.map((h, i) => `${i ? 'L' : 'M'}${x(i)},${y(h.revenue)}`).join(' ')
  const area = `${line} L${x(hours.length - 1)},100 L${x(0)},100 Z`
  const point = hours[active]

  function handlePointer(e) {
    const box = e.currentTarget.getBoundingClientRect()
    const index = Math.floor(((e.clientX - box.left) / box.width) * hours.length)
    setActive(index >= 0 && index < hours.length ? index : null)
  }

  function handleKey(e) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (!step) return
    e.preventDefault()
    setActive((i) => Math.min(hours.length - 1, Math.max(0, (i ?? 0) + step)))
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
          aria-label="Grafik pendapatan per jam. Gunakan panah kiri dan kanan untuk membaca tiap jam."
          className="relative h-48 touch-pan-y"
          onPointerMove={handlePointer}
          onPointerDown={handlePointer}
          onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}
          onFocus={(e) => e.target.matches(':focus-visible') && setActive(0)}
          onBlur={() => setActive(null)}
          onKeyDown={handleKey}
        >
          {[0, 50, 100].map((top) => (
            <div key={top} className="absolute inset-x-0 border-t border-line" style={{ top: `${top}%` }} />
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            <path d={area} className="fill-maroon-light/10" />
            <path
              d={line}
              fill="none"
              className="stroke-maroon-light"
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {/* Titik digambar dengan HTML agar tetap bulat walaupun SVG direntangkan. */}
          {hours.map((h, i) =>
            h.transactions > 0 || i === active ? (
              <span
                key={h.hour}
                className={`absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-maroon-light ${
                  i === active ? 'scale-150' : ''
                }`}
                style={{ left: `${x(i)}%`, top: `${y(h.revenue)}%` }}
              />
            ) : null
          )}
          {point && (
            <>
              <div className="pointer-events-none absolute inset-y-0 border-l border-dashed border-maroon-light/40" style={{ left: `${x(active)}%` }} />
              <div
                role="status"
                className="pointer-events-none absolute -top-7 z-10 whitespace-nowrap rounded-xl border border-line bg-white px-3 py-2 shadow-md"
                style={{ left: `${x(active)}%`, transform: `translateX(-${x(active)}%)` }}
              >
                <p className="text-sm font-bold text-ink">{rupiah(point.revenue)}</p>
                <p>
                  {jamLabel(point.hour)}–{jamLabel(point.hour + 1)} · {point.transactions} transaksi
                </p>
              </div>
            </>
          )}
        </div>
        <div className="mt-2 grid" style={{ gridTemplateColumns: `repeat(${hours.length}, minmax(0, 1fr))` }} aria-hidden="true">
          {hours.map((h, i) => (
            <span key={h.hour} className="flex justify-center whitespace-nowrap tabular-nums">
              {i % 2 === 0 && String(h.hour).padStart(2, '0')}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
