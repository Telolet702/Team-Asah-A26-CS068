import { Router } from 'express'
import { bearerToken, requireCashier } from '../auth.js'
import { HttpError } from '../errors.js'
import { changePassword, login, logout, registerCashier } from '../services/auth.js'

export const authRouter = Router()

// Membatasi tebakan password per alamat IP dan username, serta pendaftaran per alamat IP.
// Disimpan di memori, hilang saat server dijalankan ulang.
const MAX_ATTEMPTS = 10
const WINDOW_MS = 15 * 60 * 1000
const attempts = new Map() // kunci -> { count, resetAt }

function countAttempt(key) {
  const now = Date.now()
  for (const [k, entry] of attempts) if (entry.resetAt <= now) attempts.delete(k)
  const entry = attempts.get(key) ?? { count: 0, resetAt: now + WINDOW_MS }
  if (entry.count >= MAX_ATTEMPTS) {
    throw new HttpError(429, 'Terlalu banyak percobaan. Coba lagi dalam 15 menit.')
  }
  entry.count += 1
  attempts.set(key, entry)
}

// Mengambil isian teks dari body; semuanya wajib diisi.
function readFields(body, fields, message) {
  const values = fields.map((field) => body?.[field])
  if (values.some((v) => typeof v !== 'string' || !v.trim())) throw new HttpError(400, message)
  return values
}

const guessKey = (req, username) => `${req.ip} ${username.trim().toLowerCase()}`

authRouter.post('/login', async (req, res) => {
  const [username, password] = readFields(req.body, ['username', 'password'], 'Isi username dan password.')
  const key = guessKey(req, username)
  countAttempt(key)
  const session = await login(username, password)
  attempts.delete(key)
  res.json(session)
})

// Siapa saja boleh mendaftar; akun baru langsung masuk.
authRouter.post('/register', async (req, res) => {
  const [username, name, password] = readFields(
    req.body,
    ['username', 'name', 'password'],
    'Isi username, nama, dan password.',
  )
  countAttempt(`daftar ${req.ip}`)
  res.status(201).json(await registerCashier({ username, name, password }))
})

// Batas percobaannya sama dengan login, karena password lama bisa ditebak lewat sini.
authRouter.post('/password', async (req, res) => {
  const [username, oldPassword, newPassword] = readFields(
    req.body,
    ['username', 'old_password', 'new_password'],
    'Isi username, password lama, dan password baru.',
  )
  const key = guessKey(req, username)
  countAttempt(key)
  await changePassword(username, oldPassword, newPassword)
  attempts.delete(key)
  res.status(204).end()
})

authRouter.post('/logout', requireCashier, async (req, res) => {
  await logout(bearerToken(req))
  res.status(204).end()
})
