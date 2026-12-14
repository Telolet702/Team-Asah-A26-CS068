import { app } from './app.js'
import { setupDatabase } from './db.js'

await setupDatabase()

const port = process.env.PORT || 3000
app.listen(port, (err) => {
  if (err) throw err
  console.log(`Backend berjalan di http://localhost:${port}/api/v1`)
})
