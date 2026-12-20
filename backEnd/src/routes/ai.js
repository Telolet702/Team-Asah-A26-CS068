import { Router } from 'express'
import { bearerToken } from '../auth.js'
import { HttpError } from '../errors.js'
import { isSessionValid } from '../services/auth.js'
import { salesReport } from '../services/reports.js'

export const aiRouter = Router()

// Dibaca saat ada permintaan, bukan saat file dimuat, karena dotenv baru jalan sesudahnya.
// 127.0.0.1 dipakai, bukan localhost: di Windows localhost sering mengarah ke IPv6
// sedangkan uvicorn hanya mendengarkan di IPv4.
const aiServiceUrl = () => (process.env.AI_SERVICE_URL || 'http://127.0.0.1:8080').replace(/\/$/, '')

async function forward(path, body) {
  let upstream
  try {
    upstream = await fetch(`${aiServiceUrl()}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    })
  } catch {
    throw new HttpError(503, 'Layanan AI sedang tidak dapat dihubungi.')
  }
  const data = await upstream.json().catch(() => null)
  if (!upstream.ok || !data) throw new HttpError(502, 'Layanan AI mengirim jawaban yang tidak dikenali.')
  return data
}

// Tanggal menurut waktu server, format YYYY-MM-DD. daysAgo 0 berarti hari ini.
function dateOnly(daysAgo = 0) {
  const now = new Date()
  const shifted = new Date(now.getTime() - now.getTimezoneOffset() * 60000 - daysAgo * 86400000)
  return shifted.toISOString().slice(0, 10)
}

// Pembeli hanya boleh tahu menu apa yang populer — tanpa jumlah porsi, omzet, atau transaksi.
async function popularMenus() {
  const report = await salesReport({ from: dateOnly(30), to: dateOnly(0) }).catch(() => null)
  return report?.menus?.slice(0, 5).map((m) => m.name) ?? []
}

aiRouter.post('/chat', async (req, res) => {
  const { message } = req.body ?? {}
  if (typeof message !== 'string' || !message.trim()) {
    throw new HttpError(400, 'Pesan tidak boleh kosong.')
  }

  // Peran ditentukan dari token, BUKAN dari yang dikirim browser. Pembeli yang mengubah
  // permintaan secara manual tetap dianggap pelanggan dan tidak pernah menerima data penjualan.
  const token = bearerToken(req)
  const isKasir = token ? await isSessionValid(token) : false

  // Rekap gagal diambil bukan alasan menggagalkan percakapan.
  const date = dateOnly(0)
  const salesSummary = isKasir ? await salesReport({ from: date, to: date }).catch(() => null) : null
  const popular = isKasir ? [] : await popularMenus()

  res.json(
    await forward('/api/v1/ai/chat', {
      message,
      role: isKasir ? 'kasir' : 'customer',
      sales_summary: salesSummary,
      popular_menus: popular,
    })
  )
})

aiRouter.post('/recommend', async (req, res) => {
  const { items, top_k } = req.body ?? {}
  if (!Array.isArray(items) || items.length === 0) {
    throw new HttpError(400, 'Kirim minimal satu item.')
  }
  res.json(await forward('/api/v1/ai/recommend', { items, top_k: top_k ?? 3 }))
})
