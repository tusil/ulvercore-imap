import db from '@adonisjs/lucid/services/db'
import { EmailEventDTO } from '#modules/imap/types/dtos'

export class MessageRepository {
  async createIfNotExists(input: { mailboxId: number; folder: string; uidvalidity: string; uid: number; event: EmailEventDTO }): Promise<{ created: boolean; id: number }> {
    const existing = await db.table('ingested_messages').where({
      mailbox_id: input.mailboxId,
      folder: input.folder,
      uidvalidity: input.uidvalidity,
      uid: input.uid,
    }).first()

    if (existing) {
      return { created: false, id: existing.id }
    }

    const [row] = await db.table('ingested_messages').insert({
      mailbox_id: input.mailboxId,
      folder: input.folder,
      uidvalidity: input.uidvalidity,
      uid: input.uid,
      event_id: input.event.eventId,
      message_id: input.event.messageId,
      payload_json: JSON.stringify(input.event),
    }).returning('*')

    return { created: true, id: row.id }
  }

  async findEventById(ingestedMessageId: number): Promise<EmailEventDTO | null> {
    const row = await db.table('ingested_messages').where('id', ingestedMessageId).first()
    if (!row) return null
    return JSON.parse(row.payload_json)
  }
}
