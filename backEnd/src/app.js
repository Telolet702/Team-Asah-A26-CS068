import cors from 'cors'
import express from 'express'
import { HttpError } from './errors.js'
import { aiRouter } from './routes/ai.js'
import { authRouter } from './routes/auth.js'
import { menusRouter } from './routes/menus.js'
import { ordersRouter } from './routes/orders.js'
import { reportsRouter } from './routes/reports.js'

export const app = express()

app.use(cors())
app.use(express.json())

app.get('/api/v1/health', (_req, res) => res.json({ status: 'ok' }))

app.use('/api/v1/ai', aiRouter)
app.use('/api/v1/auth', authRouter)
app.use('/api/v1/menus', menusRouter)
app.use('/api/v1/orders', ordersRouter)
app.use('/api/v1/reports', reportsRouter)

app.use(() => {
  throw new HttpError(404, 'Alamat tidak ditemukan.')
})

// Semua kesalahan dikirim sebagai { message }.
app.use((err, _req, res, next) => {
  if (res.headersSent) return next(err)
  if (err instanceof HttpError) return res.status(err.status).json({ message: err.message })
  // Kesalahan dari Express, misalnya JSON rusak atau body terlalu besar.
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ message: 'Format permintaan tidak valid.' })
  }
  console.error(err)
  res.status(500).json({ message: 'Terjadi kesalahan pada server. Coba lagi.' })
})

// Di Vercel app ini dijalankan sebagai function, jadi tidak boleh memanggil listen().
// Di komputer sendiri server dinyalakan seperti biasa, sekalian menyiapkan tabel.
if (!process.env.VERCEL) {
  const { setupDatabase } = await import('./db.js')
  await setupDatabase()
  const port = process.env.PORT || 3000
  app.listen(port, () => {
    console.log(`Backend berjalan di http://localhost:${port}/api/v1`)
  })
}

export default app
