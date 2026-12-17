export async function up(knex) {
  await knex.schema.createTable('cashiers', (t) => {
    t.increments('id')
    t.string('username', 40).notNullable().unique()
    t.string('name', 40).notNullable()
    t.string('password_hash').notNullable() // salt:hash, lihat services/auth.js
  })

  // Yang disimpan hanya hash token, sehingga isi tabel ini tidak bisa dipakai untuk masuk.
  await knex.schema.createTable('sessions', (t) => {
    t.string('token_hash', 64).primary()
    t.integer('cashier_id').notNullable().references('cashiers.id').onDelete('CASCADE')
    t.string('expires_at').notNullable()
  })
}

export async function down(knex) {
  await knex.schema.dropTable('sessions')
  await knex.schema.dropTable('cashiers')
}
