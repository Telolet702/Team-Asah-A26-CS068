import { Router } from 'express'
import { bearerToken, requireCashier } from '../auth.js'
import { HttpError } from '../errors.js'
import { login, logout } from '../services/auth.js'

export const authRouter = Router()

// Membatasi tebakan password per alamat IP dan username. Disimpan di memori, hilang saat server dijalankan ulang.
const MAX_ATTEMPTS = 10
const WINDOW_MS = 15 * 60 * 1000
const attempts = new Map() // kunci -> { count, resetAt }

function countAttempt(key) {
  const now = Date.now()
  for (const [k, entry] of attempts) if (entry.resetAt <= now) attempts.delete(k)
  const entry = attempts.get(key) ?? { count: 0, resetAt: now + WINDOW_MS }
  if (entry.count >= MAX_ATTEMPTS) {
    throw new HttpError(429, 'Terlalu banyak percobaan masuk. Coba lagi dalam 15 menit.')
  }
  entry.count += 1
  attempts.set(key, entry)
}

authRouter.post('/login', async (req, res) => {
  const { username, password } = req.body ?? {}
  if (typeof username !== 'string' || typeof password !== 'string' || !username.trim() || !password) {
    throw new HttpError(400, 'Isi username dan password.')
  }
  const key = `${req.ip} ${username.trim().toLowerCase()}`
  countAttempt(key)
  const session = await login(username, password)
  attempts.delete(key)
  res.json(session)
})

authRouter.post('/logout', requireCashier, async (req, res) => {
  await logout(bearerToken(req))
  res.status(204).end()
})
