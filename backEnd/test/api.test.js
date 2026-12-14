import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'

// Selalu memakai database terpisah, tidak pernah DATABASE_URL milik aplikasi.
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL || 'sqlite:///:memory:'
const { db, setupDatabase } = await import('../src/db.js')
const { app } = await import('../src/app.js')

let server, base

before(async () => {
  await setupDatabase()
  server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  base = `http://localhost:${server.address().port}/api/v1`
})

after(async () => {
  server.closeAllConnections()
  server.close()
  await db.destroy()
})

async function api(method, path, body) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
  return { status: res.status, body: await res.json() }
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
