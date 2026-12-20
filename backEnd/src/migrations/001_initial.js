// Semua nominal disimpan sebagai bilangan bulat rupiah.
// Waktu disimpan sebagai teks ISO UTC, order_date sebagai tanggal WITA (YYYY-MM-DD).
export async function up(knex) {
  await knex.schema.createTable('menus', (t) => {
    t.integer('id').primary()
    t.string('name').notNullable().unique()
    t.integer('price').notNullable()
    t.string('category').notNullable()
    t.string('image')
  })

  // Nomor antrean terakhir per hari.
  await knex.schema.createTable('queue_counters', (t) => {
    t.string('order_date', 10).primary()
    t.integer('last_number').notNullable()
  })

  await knex.schema.createTable('orders', (t) => {
    t.increments('id')
    t.string('order_date', 10).notNullable()
    t.integer('queue_number').notNullable()
    t.string('customer_name', 40)
    t.string('status', 10).notNullable() // pending | paid
    t.integer('total').notNullable()
    t.string('created_at').notNullable()
    t.string('paid_at')
    t.unique(['order_date', 'queue_number'])
  })

  // Nama dan harga disalin saat memesan agar riwayat tidak berubah ketika harga menu berubah.
  await knex.schema.createTable('order_items', (t) => {
    t.increments('id')
    t.integer('order_id').notNullable().references('orders.id').onDelete('CASCADE')
    t.integer('menu_id').notNullable().references('menus.id')
    t.string('name').notNullable()
    t.integer('price').notNullable()
    t.integer('qty').notNullable()
    t.unique(['order_id', 'menu_id'])
  })

  await knex.schema.createTable('payments', (t) => {
    t.increments('id')
    t.integer('order_id').notNullable().unique().references('orders.id') // satu pembayaran per pesanan
    t.string('method', 10).notNullable() // cash | qris
    t.integer('amount').notNullable()
    t.integer('cash_received')
    t.string('paid_at').notNullable()
  })
}

export async function down(knex) {
  for (const table of ['payments', 'order_items', 'orders', 'queue_counters', 'menus']) {
    await knex.schema.dropTable(table)
  }
}
