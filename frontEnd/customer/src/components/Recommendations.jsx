import { useEffect, useState } from 'react'
import { getRecommendations } from '../lib/api'
import { rupiah } from '../lib/format'

// Saran menu pendamping dari model rekomendasi. Gagal memuat tidak ditampilkan sebagai error:
// ini pelengkap, bukan bagian wajib dari alur memesan.
export default function Recommendations({ lines, menu, onAdd }) {
  const [data, setData] = useState(null)
  const names = lines.map((l) => l.item.name)
  const kunci = names.join('|')

  useEffect(() => {
    if (names.length === 0) {
      setData(null)
      return
    }
    let batal = false
    // Jeda singkat supaya menekan + berkali-kali tidak memicu banyak permintaan.
    const timer = setTimeout(() => {
      getRecommendations(names)
        .then((hasil) => !batal && setData(hasil))
        .catch(() => !batal && setData(null))
    }, 400)
    return () => {
      batal = true
      clearTimeout(timer)
    }
  }, [kunci])

  if (!data) return null

  // Nama dari model dicocokkan ke daftar menu; yang sudah ada di keranjang dibuang.
  const saran = (data.recommendations ?? [])
    .map((r) => menu.find((m) => m.name === r.menu))
    .filter((m) => m && !lines.some((l) => l.item.id === m.id))
    .slice(0, 3)

  if (saran.length === 0) return null

  return (
    <section className="mx-4 mt-4 rounded-2xl bg-white p-4">
      <h2 className="text-sm font-bold">{data.bundle_name || 'Sering dibeli bersama'}</h2>
      {data.pitch && <p className="mt-1 text-xs text-neutral-500">{data.pitch}</p>}
      <ul className="mt-3 divide-y">
        {saran.map((m) => (
          <li key={m.id} className="flex items-center justify-between gap-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{m.name}</p>
              <p className="text-xs text-maroon">{rupiah(m.price)}</p>
            </div>
            <button
              onClick={() => onAdd(m.id)}
              className="shrink-0 rounded-lg border border-maroon px-3 py-1.5 text-xs font-medium text-maroon"
            >
              + Tambah
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
