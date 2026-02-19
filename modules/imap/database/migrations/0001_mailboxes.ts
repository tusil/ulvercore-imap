import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'mailboxes'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table.string('tenant_id').notNullable().index()
      table.string('label').notNullable()
      table.string('imap_host').notNullable().index()
      table.integer('imap_port').notNullable()
      table.boolean('tls').notNullable().defaultTo(true)
      table.string('auth_type').notNullable().defaultTo('password')
      table.string('username').notNullable()
      table.text('password_encrypted').notNullable()
      table.string('status').notNullable().defaultTo('disabled').index()
      table.text('last_error').nullable()
      table.timestamp('last_connected_at').nullable()
      table.timestamp('next_poll_at').nullable().index()
      table.timestamp('created_at').notNullable().defaultTo(this.now())
      table.timestamp('updated_at').notNullable().defaultTo(this.now())
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
