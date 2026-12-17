import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { db } from '../db.js'
import { HttpError } from '../errors.js'

const SESSION_MS = 12 * 60 * 60 * 1000 // cukup untuk satu hari kerja
const MIN_PASSWORD = 8
const scryptAsync = promisify(scrypt)

const hashToken = (token) => createHash('sha256').update(token).digest('hex')
const normalizeUsername = (username) => username.trim().toLowerCase()

async function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  return `${salt}:${(await scryptAsync(password, salt, 32)).toString('hex')}`
}

async function passwordMatches(password, stored) {
  const actual = await hashPassword(password, stored.split(':')[0])
  return timingSafeEqual(Buffer.from(actual), Buffer.from(stored))
}

// Dibandingkan saat username tidak ada, agar lama jawabannya tidak membocorkan username yang terdaftar.
const DUMMY_HASH = await hashPassword(randomBytes(16).toString('hex'))

// Membuat akun, atau mengganti nama dan password jika username sudah ada.
export async function saveCashier({ username, name, password }) {
  const key = normalizeUsername(username)
  if (!/^[a-z0-9._-]{3,40}$/.test(key)) {
    throw new Error('Username harus 3-40 karakter: huruf, angka, titik, garis bawah, atau tanda hubung.')
  }
  if (!name.trim() || name.trim().length > 40) throw new Error('Nama harus 1-40 karakter.')
  if (password.length < MIN_PASSWORD) throw new Error(`Password minimal ${MIN_PASSWORD} karakter.`)

  const row = { username: key, name: name.trim(), password_hash: await hashPassword(password) }
  await db.transaction(async (trx) => {
    const [{ id }] = await trx('cashiers').insert(row).onConflict('username').merge().returning('id')
    // Password baru mengeluarkan semua perangkat yang masih masuk.
    await trx('sessions').where({ cashier_id: id }).del()
  })
  return key
}

export async function login(username, password) {
  const cashier = await db('cashiers').where({ username: normalizeUsername(username) }).first()
  const matches = await passwordMatches(password, cashier?.password_hash ?? DUMMY_HASH)
  if (!cashier || !matches) throw new HttpError(401, 'Username atau password salah.')

  const now = Date.now()
  const token = randomBytes(32).toString('hex')
  const expiresAt = new Date(now + SESSION_MS).toISOString()
  await db('sessions').where('expires_at', '<=', new Date(now).toISOString()).del()
  await db('sessions').insert({ token_hash: hashToken(token), cashier_id: cashier.id, expires_at: expiresAt })
  return { token, expires_at: expiresAt, cashier: { username: cashier.username, name: cashier.name } }
}

export async function logout(token) {
  await db('sessions').where({ token_hash: hashToken(token) }).del()
}

export async function isSessionValid(token) {
  const session = await db('sessions')
    .where({ token_hash: hashToken(token) })
    .where('expires_at', '>', new Date().toISOString())
    .first()
  return session !== undefined
}
