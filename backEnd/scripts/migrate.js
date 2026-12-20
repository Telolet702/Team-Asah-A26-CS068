// Membuat tabel dan menyamakan isi tabel menu: npm run migrate
import { db, setupDatabase } from '../src/db.js'

await setupDatabase()
console.log('Migrasi selesai. Tabel siap dan data menu tersinkron.')
await db.destroy()
