import { useEffect, useState } from 'react'
import { getSalesReport } from '../lib/api'
import { hariIni, METHODS, rupiah, tanggal } from '../lib/format'
import { last30Days, monthLabel, monthPeriod, shiftMonth } from '../lib/period'
import DailyChart from './DailyChart'
import Icon from './Icon'
import Thumb from './Thumb'

const MODES = { month: 'Per bulan', last30: '30 hari terakhir' }
const TOP_MENUS = 5

export default function DashboardPage({ images }) {
  const today = hariIni()
  const [mode, setMode] = useState('month')
  const [month, setMonth] = useState(today.slice(0, 7))
  const [result, setResult] = useState(null) // { report, days }
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const { from, to, days } = mode === 'month' ? monthPeriod(month, today) : last30Days(today)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    getSalesReport(from, to)
      .then((report) => active && setResult({ report, days }))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [from, to, days])

  return (
    <main className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-5xl px-4 py-5 md:p-6">
        <h1 className="text-2xl font-bold">Dashboard penjualan</h1>
        <p className="mt-1 text-sm text-muted">Dihitung dari pesanan yang sudah lunas.</p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div role="group" aria-label="Periode" className="flex gap-1 rounded-xl border border-line bg-white p-1">
            {Object.entries(MODES).map(([key, label]) => (
              <button
                key={key}
                aria-pressed={mode === key}
                onClick={() => setMode(key)}
                className={`min-h-11 rounded-lg px-3 text-sm font-semibold ${mode === key ? 'bg-blush text-maroon-light' : 'text-muted'}`}
              >
                {label}
              </button>
            ))}
          </div>
          {mode === 'month' ? (
            <div className="flex items-center gap-1">
              <MonthButton label="Bulan sebelumnya" icon="back" onClick={() => setMonth((m) => shiftMonth(m, -1))} />
              <p aria-live="polite" className="w-36 text-center text-sm font-semibold">{monthLabel(month)}</p>
              <MonthButton
                label="Bulan berikutnya"
                icon="next"
                disabled={month >= today.slice(0, 7)}
                onClick={() => setMonth((m) => shiftMonth(m, 1))}
              />
            </div>
          ) : (
            <p className="text-sm text-muted">{tanggal(from)} – {tanggal(to)}</p>
          )}
        </div>

        {error && <p role="alert" className="card mt-4 py-8 text-center text-sm text-red-800">{error}</p>}
        {!error && !result && <p className="py-8 text-center text-sm text-muted">Memuat dashboard...</p>}
        {!error && result && (
          <div aria-busy={loading} className={loading ? 'opacity-50' : ''}>
            <Report key={result.report.from + result.report.to} {...result} images={images} />
          </div>
        )}
      </div>
    </main>
  )
}

function MonthButton({ label, icon, ...props }) {
  return (
    <button
      aria-label={label}
      className="flex h-11 w-11 items-center justify-center rounded-full text-maroon-light hover:bg-blush disabled:opacity-30"
      {...props}
    >
      <Icon name={icon} />
    </button>
  )
}

function Report({ report, days, images }) {
  const [showAll, setShowAll] = useState(false)
  const { revenue, transactions, daily, methods, menus } = report

  if (transactions === 0) {
    return <p className="card mt-4 py-12 text-center text-sm text-muted">Belum ada penjualan pada periode ini.</p>
  }

  const stats = [
    ['Pendapatan', rupiah(revenue)],
    ['Transaksi', transactions.toLocaleString('id-ID')],
    ['Rata-rata per transaksi', rupiah(Math.round(revenue / transactions))],
    ['Porsi terjual', menus.reduce((sum, m) => sum + m.qty, 0).toLocaleString('id-ID')],
  ]

  return (
    <>
      <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="card flex flex-col justify-between">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="mt-1 whitespace-nowrap text-base font-bold md:text-2xl">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="card mt-3">
        <h2 className="font-bold">Pendapatan per hari</h2>
        <DailyChart daily={daily} days={days} />
        <details className="mt-4 border-t border-line pt-3 text-sm">
          <summary className="cursor-pointer font-semibold text-maroon-light">Lihat sebagai tabel</summary>
          <table className="mt-3 w-full tabular-nums">
            <thead className="text-xs text-muted">
              <tr>
                <th className="py-2 text-left font-medium">Tanggal</th>
                <th className="py-2 text-right font-medium">Transaksi</th>
                <th className="py-2 text-right font-medium">Pendapatan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {daily.map((d) => (
                <tr key={d.date}>
                  <td className="py-2">{tanggal(d.date)}</td>
                  <td className="py-2 text-right">{d.transactions}</td>
                  <td className="py-2 text-right">{rupiah(d.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </section>

      <div className="mt-3 grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="card">
          <h2 className="font-bold">Menu terlaris</h2>
          <ol className="mt-3 space-y-3">
            {(showAll ? menus : menus.slice(0, TOP_MENUS)).map((m) => (
              <li key={m.menu_id} className="flex items-center gap-3 text-sm">
                <Thumb src={images[m.menu_id]} className="h-11 w-11 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <p className="flex justify-between gap-3">
                    <span className="min-w-0 truncate font-semibold">{m.name}</span>
                    <span className="shrink-0 font-semibold">{m.qty} porsi</span>
                  </p>
                  <div className="mt-1 flex items-center gap-3">
                    <div className="h-2 flex-1">
                      <div className="h-full rounded-r bg-maroon-light" style={{ width: `${(m.qty / menus[0].qty) * 100}%` }} />
                    </div>
                    <span className="w-24 shrink-0 text-right text-xs tabular-nums text-muted">{rupiah(m.revenue)}</span>
                  </div>
                </div>
              </li>
            ))}
          </ol>
          {menus.length > TOP_MENUS && (
            <button className="btn-soft mt-4" aria-expanded={showAll} onClick={() => setShowAll((v) => !v)}>
              {showAll ? 'Tampilkan lebih sedikit' : `Lihat semua (${menus.length} menu)`}
            </button>
          )}
        </section>

        <section className="card">
          <h2 className="font-bold">Metode pembayaran</h2>
          <ul className="mt-1 divide-y divide-line">
            {methods.map((m) => (
              <li key={m.method} className="flex items-center gap-3 py-3 text-sm last:pb-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream text-maroon-light">
                  <Icon name={m.method} />
                </span>
                <span className="flex-1">
                  <span className="block font-semibold">{METHODS[m.method]}</span>
                  <span className="block text-xs text-muted">{m.transactions} transaksi</span>
                </span>
                <span className="font-semibold tabular-nums">{rupiah(m.revenue)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
