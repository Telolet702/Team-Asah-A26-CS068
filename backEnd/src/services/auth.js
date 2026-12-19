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

function checkPassword(password) {
  if (password.length < MIN_PASSWORD) throw new HttpError(400, `Password minimal ${MIN_PASSWORD} karakter.`)
}

// Memeriksa isi akun dan mengembalikan baris siap simpan untuk tabel cashiers.
async function accountRow({ username, name, password }) {
  const key = normalizeUsername(username)
  if (!/^[a-z0-9._-]{3,40}$/.test(key)) {
    throw new HttpError(400, 'Username harus 3-40 karakter: huruf, angka, titik, garis bawah, atau tanda hubung.')
  }
  if (!name.trim() || name.trim().length > 40) throw new HttpError(400, 'Nama harus 1-40 karakter.')
  checkPassword(password)
  return { username: key, name: name.trim(), password_hash: await hashPassword(password) }
}

// Untuk scripts/kasir.js: membuat akun, atau mengganti nama dan password jika username sudah ada.
export async function saveCashier(account) {
  const row = await accountRow(account)
  await db.transaction(async (trx) => {
    const [{ id }] = await trx('cashiers').insert(row).onConflict('username').merge().returning('id')
    // Password baru mengeluarkan semua perangkat yang masih masuk.
    await trx('sessions').where({ cashier_id: id }).del()
  })
  return row.username
}

// Pendaftaran dari halaman login: hanya membuat akun baru, tidak pernah menimpa akun yang sudah ada.
export async function registerCashier(account) {
  const row = await accountRow(account)
  const [created] = await db('cashiers').insert(row).onConflict('username').ignore().returning('id')
  if (!created) throw new HttpError(409, 'Username sudah dipakai. Pilih username lain.')
  return login(row.username, account.password)
}

async function verifyCashier(username, password) {
  const cashier = await db('cashiers').where({ username: normalizeUsername(username) }).first()
  const matches = await passwordMatches(password, cashier?.password_hash ?? DUMMY_HASH)
  if (!cashier || !matches) throw new HttpError(401, 'Username atau password salah.')
  return cashier
}

// Wajib dengan password lama, karena endpoint ini bisa dipanggil tanpa login.
export async function changePassword(username, oldPassword, newPassword) {
  const { id } = await verifyCashier(username, oldPassword)
  checkPassword(newPassword)
  const passwordHash = await hashPassword(newPassword)
  await db.transaction(async (trx) => {
    await trx('cashiers').where({ id }).update({ password_hash: passwordHash })
    await trx('sessions').where({ cashier_id: id }).del()
  })
}

export async function login(username, password) {
  const cashier = await verifyCashier(username, password)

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
