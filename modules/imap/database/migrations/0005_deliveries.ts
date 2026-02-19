import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'deliveries'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table.integer('ingested_message_id').unsigned().references('id').inTable('ingested_messages').onDelete('CASCADE').notNullable()
      table.string('endpoint').notNullable()
      table.string('status').notNullable().index()
      table.integer('attempts').notNullable().defaultTo(1)
      table.text('last_error').nullable()
      table.timestamp('created_at').notNullable().defaultTo(this.now())
      table.timestamp('updated_at').notNullable().defaultTo(this.now())
      table.index(['ingested_message_id', 'status'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
