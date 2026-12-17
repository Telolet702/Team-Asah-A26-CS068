// Membuat akun kasir atau mengganti password-nya: npm run kasir
import { createInterface } from 'node:readline/promises'
import { db, setupDatabase } from '../src/db.js'
import { saveCashier } from '../src/services/auth.js'

const rl = createInterface({ input: process.stdin, output: process.stdout })
const lines = rl[Symbol.asyncIterator]()
async function ask(question) {
  process.stdout.write(question)
  return (await lines.next()).value ?? ''
}

try {
  const username = await ask('Username: ')
  const name = await ask('Nama kasir: ')
  const password = await ask('Password (minimal 8 karakter): ')
  await setupDatabase()
  console.log(`Akun "${await saveCashier({ username, name, password })}" tersimpan.`)
} catch (err) {
  console.error(err.message)
  process.exitCode = 1
} finally {
  rl.close()
  await db.destroy()
}
