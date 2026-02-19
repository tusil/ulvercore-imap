import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'ingested_messages'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table.integer('mailbox_id').unsigned().references('id').inTable('mailboxes').onDelete('CASCADE').notNullable()
      table.string('folder').notNullable()
      table.string('uidvalidity').notNullable()
      table.bigInteger('uid').notNullable()
      table.string('event_id').notNullable().index()
      table.string('message_id').nullable().index()
      table.text('payload_json').notNullable()
      table.unique(['mailbox_id', 'folder', 'uidvalidity', 'uid'])
      table.timestamp('created_at').notNullable().defaultTo(this.now())
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
