import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'
import knex from 'knex'
import { MENUS } from './data/menus.js'

const srcDir = path.dirname(fileURLToPath(import.meta.url))
const backEndDir = path.resolve(srcDir, '..')

// .env berada di root repositori (lihat README utama).
dotenv.config({ path: path.resolve(backEndDir, '../.env'), quiet: true })

// DATABASE_URL: "sqlite:///nama_file.db" (lokal) atau "postgresql://..." (online).
function connectionConfig(url) {
  if (/^postgres(ql)?:\/\//.test(url)) return { client: 'pg', connection: url }
  if (!url.startsWith('sqlite:///')) {
    throw new Error('DATABASE_URL harus diawali "sqlite:///" atau "postgresql://".')
  }
  const file = url.slice('sqlite:///'.length)
  return {
    client: 'better-sqlite3',
    connection: { filename: file === ':memory:' ? file : path.resolve(backEndDir, file) },
    useNullAsDefault: true,
    pool: {
      min: 1,
      max: 1,
      afterCreate(conn, done) {
        conn.pragma('foreign_keys = ON')
        done()
      },
    },
  }
}

export const db = knex({
  ...connectionConfig(process.env.DATABASE_URL || 'sqlite:///kasir_paddock.db'),
  migrations: { directory: path.join(srcDir, 'migrations') },
})

// Membuat tabel yang belum ada dan menyamakan isi tabel menu dengan src/data/menus.js.
export async function setupDatabase() {
  await db.migrate.latest()
  await db('menus').insert(MENUS).onConflict('id').merge()
}
