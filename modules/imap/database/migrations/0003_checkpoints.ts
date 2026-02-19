import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'folder_checkpoints'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table.integer('mailbox_id').unsigned().references('id').inTable('mailboxes').onDelete('CASCADE').notNullable()
      table.string('folder').notNullable()
      table.string('uidvalidity').notNullable()
      table.bigInteger('last_uid').notNullable().defaultTo(0)
      table.unique(['mailbox_id', 'folder'])
      table.timestamp('created_at').notNullable().defaultTo(this.now())
      table.timestamp('updated_at').notNullable().defaultTo(this.now())
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
