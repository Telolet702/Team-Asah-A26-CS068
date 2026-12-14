export async function up(knex) {
  await knex.schema.alterTable('orders', (t) => {
    t.string('order_type', 10).notNullable().defaultTo('dine_in') // dine_in | takeaway
  })
}

export async function down(knex) {
  await knex.schema.alterTable('orders', (t) => t.dropColumn('order_type'))
}
