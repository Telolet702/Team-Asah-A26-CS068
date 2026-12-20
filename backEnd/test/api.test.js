import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'

// Selalu memakai database terpisah, tidak pernah DATABASE_URL milik aplikasi.
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL || 'sqlite:///:memory:'
// Mencegah src/app.js menyalakan server sendiri; test memakai port acak.
process.env.VERCEL = '1'
const { db, setupDatabase } = await import('../src/db.js')
const { app } = await import('../src/app.js')
const { saveCashier } = await import('../src/services/auth.js')

const ACCOUNT = { username: 'tes-kasir', password: 'rahasia-tes' }
let server, base, token

before(async () => {
  await setupDatabase()
  server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  base = `http://localhost:${server.address().port}/api/v1`
  await saveCashier({ ...ACCOUNT, name: 'Kasir Tes' })
  token = (await api('POST', '/auth/login', ACCOUNT)).body.token
})

after(async () => {
  server.closeAllConnections()
  server.close()
  await db.destroy()
})

// Bawaannya sebagai kasir. Isi auth dengan null untuk memanggil tanpa login.
async function api(method, path, body, auth = token) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(auth && { Authorization: `Bearer ${auth}` }) },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
  return { status: res.status, body: res.status === 204 ? null : await res.json() }
}

const item = (menu_id, qty) => ({ menu_id, qty })
const newOrder = async (...items) => (await api('POST', '/orders', { items })).body
const listIds = async (status) => (await api('GET', `/orders?status=${status}`)).body.map((o) => o.id)

test('menu: 24 menu dari database, aman dijalankan ulang', async () => {
  await setupDatabase()
  const { status, body } = await api('GET', '/menus')
  assert.equal(status, 200)
  assert.equal(body.length, 24)
  assert.deepEqual(body[0], {
    id: 1,
    name: 'Mie Ayam',
    price: 18000,
    category: 'Makanan',
    image: '/img/mie_Ayam.jpg',
  })
})

test('pesanan: total dihitung server, harga dari klien diabaikan', async () => {
  const { status, body } = await api('POST', '/orders', {
    customer_name: '  Meja 4 ',
    total: 1,
    items: [{ menu_id: 1, qty: 2, price: 1 }, item(10, 1), item(10, 2)],
  })
  assert.equal(status, 201)
  assert.equal(body.total, 2 * 18000 + 3 * 5000)
  assert.equal(body.customer_name, 'Meja 4')
  assert.equal(body.status, 'pending')
  assert.equal(body.items.length, 2)
  assert.deepEqual((await api('GET', `/orders/${body.id}`)).body, body)
  assert.ok((await listIds('pending')).includes(body.id))
})

test('pesanan: input tidak valid ditolak dengan pesan', async () => {
  const countBefore = (await listIds('pending')).length
  const invalid = [
    undefined,
    {},
    { items: [] },
    { items: 'x' },
    { items: [null] },
    ...[0, -1, 1.5, '2', 'dua', null, 100].map((qty) => ({ items: [item(1, qty)] })),
    { items: [item(1, 60), item(1, 60)] },
    { items: [item(999, 1)] },
    { items: [item('1', 1)] },
    { customer_name: 'a'.repeat(41), items: [item(1, 1)] },
    { customer_name: 5, items: [item(1, 1)] },
    { order_type: 'antar', items: [item(1, 1)] },
    '{rusak',
  ]
  for (const body of invalid) {
    const res = await api('POST', '/orders', body)
    assert.equal(res.status, 400, JSON.stringify(body))
    assert.ok(res.body.message)
  }
  assert.equal((await listIds('pending')).length, countBefore)
})

test('pesanan: nomor antrean unik saat banyak pesanan masuk bersamaan', async () => {
  const orders = await Promise.all(Array.from({ length: 20 }, () => newOrder(item(1, 1))))
  const numbers = orders.map((o) => o.queue_number).sort((a, b) => a - b)
  assert.equal(new Set(numbers).size, 20)
  assert.equal(numbers.at(-1) - numbers[0], 19)
})

test('ubah pesanan: jenis dan jumlah diperbarui, total dihitung ulang', async () => {
  const order = await newOrder(item(1, 2), item(10, 1))
  assert.equal(order.order_type, 'dine_in')
  const patch = (body) => api('PATCH', `/orders/${order.id}`, body)

  const typed = (await patch({ order_type: 'takeaway' })).body
  assert.equal(typed.order_type, 'takeaway')
  assert.deepEqual(typed.items, order.items)

  const edited = (await patch({ items: [item(1, 3)] })).body
  assert.equal(edited.total, 54000)
  assert.equal(edited.items.length, 1)
  assert.equal(edited.order_type, 'takeaway')

  for (const body of [undefined, {}, { items: [] }, { items: [item(1, 0)] }, { items: [item(999, 1)] }, { order_type: 'x' }]) {
    assert.equal((await patch(body)).status, 400, JSON.stringify(body))
  }
  assert.equal((await api('GET', `/orders/${order.id}`)).body.total, 54000)
})

test('ubah pesanan: harga saat memesan dipertahankan', async () => {
  const { id } = await newOrder(item(24, 1))
  await db('menus').where({ id: 24 }).update({ price: 9000 })
  try {
    const { body } = await api('PATCH', `/orders/${id}`, { items: [item(24, 2)] })
    assert.equal(body.total, 10000)
  } finally {
    await setupDatabase()
  }
})

test('ubah pesanan: ditolak setelah lunas', async () => {
  const { id } = await newOrder(item(1, 2))
  await api('POST', `/orders/${id}/payments`, { method: 'qris' })
  for (const body of [{ items: [item(1, 5)] }, { order_type: 'takeaway' }]) {
    assert.equal((await api('PATCH', `/orders/${id}`, body)).status, 409)
  }
  assert.equal((await api('GET', `/orders/${id}`)).body.total, 36000)
  assert.equal((await api('PATCH', '/orders/999999', { order_type: 'dine_in' })).status, 404)
})

test('daftar pesanan: filter tanggal dan parameter salah', async () => {
  assert.deepEqual((await api('GET', '/orders?date=2020-01-01')).body, [])
  for (const query of ['status=lunas', 'date=kemarin', 'date=', 'date=2026-02-30', 'date=2026-13-01']) {
    assert.equal((await api('GET', `/orders?${query}`)).status, 400, query)
  }
  for (const id of ['999999', 'abc', '0', '99999999999']) {
    assert.equal((await api('GET', `/orders/${id}`)).status, 404, id)
  }
})

test('pembayaran: tunai dan QRIS memindahkan pesanan dari antrean ke riwayat', async () => {
  for (const method of ['cash', 'qris']) {
    const { id, total } = await newOrder(item(2, 1))
    const { status, body } = await api('POST', `/orders/${id}/payments`, { method })
    assert.equal(status, 200)
    assert.equal(body.status, 'paid')
    assert.ok(body.paid_at)
    assert.equal(body.payments[0].method, method)
    assert.equal(body.payments[0].amount, total)
    assert.ok(!(await listIds('pending')).includes(id))
    assert.equal((await listIds('paid'))[0], id)
  }
})

test('pembayaran: metode dan uang diterima divalidasi, kembalian benar', async () => {
  const { id } = await newOrder(item(1, 1))
  const invalid = [
    undefined,
    {},
    { method: 'kartu' },
    { method: 'qris', cash_received: 20000 },
    ...[17999, 0, -1, null, '', '20000'].map((cash_received) => ({ method: 'cash', cash_received })),
  ]
  for (const body of invalid) {
    assert.equal((await api('POST', `/orders/${id}/payments`, body)).status, 400, JSON.stringify(body))
  }
  const { body } = await api('POST', `/orders/${id}/payments`, { method: 'cash', cash_received: 20000 })
  assert.equal(body.payments.length, 1)
  assert.equal(body.payments[0].change, 2000)
  assert.equal((await api('POST', '/orders/999999/payments', { method: 'cash' })).status, 404)
})

test('pembayaran: klik Lunas berkali-kali hanya tercatat sekali', async () => {
  const { id } = await newOrder(item(1, 1))
  const results = await Promise.all(
    Array.from({ length: 5 }, () => api('POST', `/orders/${id}/payments`, { method: 'cash' }))
  )
  assert.ok(results.every((r) => r.status === 200))
  assert.equal(results.filter((r) => !r.body.already_paid).length, 1)
  assert.equal((await api('GET', `/orders/${id}`)).body.payments.length, 1)
  assert.equal((await listIds('paid')).filter((x) => x === id).length, 1)
})


test('login: salah ditolak, benar mendapat token, keluar mematikan token', async () => {
  for (const body of [undefined, {}, { username: 'tes-kasir' }, { username: ['x'], password: 'y' }]) {
    assert.equal((await api('POST', '/auth/login', body, null)).status, 400, JSON.stringify(body))
  }
  const wrong = await api('POST', '/auth/login', { ...ACCOUNT, password: 'salah' }, null)
  const unknown = await api('POST', '/auth/login', { username: 'tidak-ada', password: 'salah' }, null)
  assert.equal(wrong.status, 401)
  assert.deepEqual(unknown, wrong)

  const { status, body } = await api('POST', '/auth/login', { ...ACCOUNT, username: ' TES-Kasir ' }, null)
  assert.equal(status, 200)
  assert.deepEqual(body.cashier, { username: 'tes-kasir', name: 'Kasir Tes' })
  assert.equal((await api('GET', '/orders', undefined, body.token)).status, 200)
  assert.equal((await api('POST', '/auth/logout', undefined, body.token)).status, 204)
  assert.equal((await api('GET', '/orders', undefined, body.token)).status, 401)
})

test('login: sesi kedaluwarsa dan sesi lama setelah ganti password ditolak', async () => {
  const account = { username: 'kasir-dua', password: 'password-satu' }
  const signIn = async () => (await api('POST', '/auth/login', account, null)).body.token
  const check = async (t) => (await api('GET', '/orders?status=pending', undefined, t)).status
  await saveCashier({ ...account, name: 'Dua' })
  const { id } = await db('cashiers').where({ username: account.username }).first()

  const expired = await signIn()
  assert.equal(await check(expired), 200)
  await db('sessions').where({ cashier_id: id }).update({ expires_at: new Date(Date.now() - 1000).toISOString() })
  assert.equal(await check(expired), 401)

  const old = await signIn()
  await saveCashier({ ...account, password: 'password-dua', name: 'Dua' })
  assert.equal(await check(old), 401)
  assert.equal((await api('POST', '/auth/login', account, null)).status, 401)
})

test('login: tebakan password dibatasi', async () => {
  const guess = () => api('POST', '/auth/login', { username: 'target', password: 'tebakan' }, null)
  const results = await Promise.all(Array.from({ length: 12 }, guess))
  assert.equal(results.filter((r) => r.status === 401).length, 10)
  assert.equal(results.filter((r) => r.status === 429).length, 2)
})

test('daftar akun: akun baru langsung masuk, username terpakai tidak bisa ditimpa', async () => {
  const account = { username: ' Kasir.Baru ', name: ' Baru ', password: 'password-baru' }
  const { status, body } = await api('POST', '/auth/register', account, null)
  assert.equal(status, 201)
  assert.deepEqual(body.cashier, { username: 'kasir.baru', name: 'Baru' })
  assert.equal((await api('GET', '/orders', undefined, body.token)).status, 200)

  const taken = await api('POST', '/auth/register', { ...account, password: 'mengambil-alih' }, null)
  assert.equal(taken.status, 409)
  const signIn = { username: 'kasir.baru', password: 'password-baru' }
  assert.equal((await api('POST', '/auth/login', signIn, null)).status, 200)

  const invalid = [
    {},
    { ...account, name: 5 },
    { ...account, username: 'a b' },
    { ...account, username: 'lain', name: 'x'.repeat(41) },
    { ...account, username: 'lain', password: 'pendek' },
  ]
  for (const body of invalid) {
    assert.equal((await api('POST', '/auth/register', body, null)).status, 400, JSON.stringify(body))
  }
})

test('ganti password: wajib password lama, sesi lama ikut keluar', async () => {
  const account = { username: 'kasir-tiga', password: 'password-lama' }
  await saveCashier({ ...account, name: 'Tiga' })
  const old = (await api('POST', '/auth/login', account, null)).body.token
  const change = (body) => api('POST', '/auth/password', body, null)
  const next = { username: account.username, old_password: account.password, new_password: 'password-baru' }

  assert.equal((await change({ username: account.username })).status, 400)
  assert.equal((await change({ ...next, old_password: 'tebakan-salah' })).status, 401)
  assert.equal((await change({ ...next, new_password: 'pendek' })).status, 400)
  assert.equal((await api('GET', '/orders', undefined, old)).status, 200)

  assert.equal((await change({ ...next, username: ' KASIR-tiga ' })).status, 204)
  assert.equal((await api('GET', '/orders', undefined, old)).status, 401)
  assert.equal((await api('POST', '/auth/login', account, null)).status, 401)
  assert.equal((await api('POST', '/auth/login', { ...account, password: 'password-baru' }, null)).status, 200)
})

test('akses: customer tanpa login bisa memesan, tetapi tidak bisa memakai fitur kasir', async () => {
  const created = await api('POST', '/orders', { customer_name: 'Ani', items: [item(1, 1)] }, null)
  assert.equal(created.status, 201)
  const { id, queue_number } = created.body
  assert.equal((await api('GET', '/menus', undefined, null)).status, 200)
  assert.equal((await api('GET', `/orders/${id}`, undefined, null)).status, 200)

  const queue = (await api('GET', '/orders?status=pending', undefined, null)).body
  assert.deepEqual(queue.find((o) => o.id === id), { id, queue_number, status: 'pending' })

  const denied = [
    ['GET', '/orders'],
    ['GET', '/orders?status=paid'],
    ['PATCH', `/orders/${id}`, { order_type: 'takeaway' }],
    ['POST', `/orders/${id}/payments`, { method: 'cash' }],
  ]
  for (const [method, path, body] of denied) {
    assert.equal((await api(method, path, body, null)).status, 401, path)
    assert.equal((await api(method, path, body, 'token-palsu')).status, 401, path)
  }
  assert.equal((await api('GET', `/orders/${id}`)).body.status, 'pending')
})

test('laporan: hanya pesanan lunas dalam rentang, hari kosong bernilai 0', async () => {
  const orderOn = async (date, method, ...items) => {
    const { id } = await newOrder(...items)
    if (method) await api('POST', `/orders/${id}/payments`, { method })
    await db('orders').where({ id }).update({ order_date: date })
  }
  await orderOn('2025-02-01', 'cash', item(1, 2), item(10, 1)) // 41000
  await orderOn('2025-02-28', 'qris', item(10, 4)) // 20000
  await orderOn('2025-02-28', 'cash', item(1, 1)) // 18000
  await orderOn('2025-02-10', null, item(1, 9)) // belum lunas
  await orderOn('2025-03-01', 'cash', item(1, 9)) // di luar rentang

  const { status, body } = await api('GET', '/reports/sales?from=2025-02-01&to=2025-02-28')
  assert.equal(status, 200)
  assert.equal(body.revenue, 79000)
  assert.equal(body.transactions, 3)
  assert.equal(body.daily.length, 28)
  assert.deepEqual(body.daily[0], { date: '2025-02-01', revenue: 41000, transactions: 1 })
  assert.deepEqual(body.daily[9], { date: '2025-02-10', revenue: 0, transactions: 0 })
  assert.deepEqual(body.daily[27], { date: '2025-02-28', revenue: 38000, transactions: 2 })
  assert.deepEqual(body.methods, [
    { method: 'cash', revenue: 59000, transactions: 2 },
    { method: 'qris', revenue: 20000, transactions: 1 },
  ])
  assert.deepEqual(body.menus, [
    { menu_id: 10, name: 'Es Teh', qty: 5, revenue: 25000 },
    { menu_id: 1, name: 'Mie Ayam', qty: 3, revenue: 54000 },
  ])
})

test('laporan: satu hari memuat pendapatan per jam (WITA), rentang panjang tidak', async () => {
  const orderAt = async (createdAt, method, ...items) => {
    const { id } = await newOrder(...items)
    if (method) await api('POST', `/orders/${id}/payments`, { method })
    await db('orders').where({ id }).update({ order_date: '2025-04-01', created_at: createdAt })
  }
  await orderAt('2025-04-01T03:15:00.000Z', 'cash', item(1, 1)) // 11.15 WITA, 18000
  await orderAt('2025-04-01T03:50:00.000Z', 'qris', item(10, 2)) // 11.50 WITA, 10000
  await orderAt('2025-03-31T23:05:00.000Z', 'cash', item(10, 1)) // 07.05 WITA, 5000
  await orderAt('2025-04-01T05:00:00.000Z', null, item(1, 3)) // belum lunas

  const { body } = await api('GET', '/reports/sales?from=2025-04-01&to=2025-04-01')
  assert.equal(body.hourly.length, 24)
  assert.deepEqual(body.hourly[7], { hour: 7, revenue: 5000, transactions: 1 })
  assert.deepEqual(body.hourly[11], { hour: 11, revenue: 28000, transactions: 2 })
  assert.deepEqual(body.hourly[13], { hour: 13, revenue: 0, transactions: 0 })
  assert.equal(body.hourly.reduce((sum, h) => sum + h.revenue, 0), body.revenue)

  const range = await api('GET', '/reports/sales?from=2025-04-01&to=2025-04-02')
  assert.equal(range.body.hourly, undefined)
})

test('laporan: wajib login dan rentang divalidasi', async () => {
  assert.equal((await api('GET', '/reports/sales?from=2025-02-01&to=2025-02-28', undefined, null)).status, 401)
  for (const query of ['', 'from=2025-02-01', 'from=2025-02-02&to=2025-02-01', 'from=2025-02-30&to=2025-03-01', 'from=2024-01-01&to=2025-01-01']) {
    assert.equal((await api('GET', `/reports/sales?${query}`)).status, 400, query)
  }
  assert.equal((await api('GET', '/reports/sales?from=2024-01-01&to=2024-12-31')).body.daily.length, 366)
})
