import db from '@adonisjs/lucid/services/db'

export class CheckpointRepository {
  async get(mailboxId: number, folder: string): Promise<{ uidvalidity: string; lastUid: number } | null> {
    const row = await db.table('folder_checkpoints').where({ mailbox_id: mailboxId, folder }).first()
    return row ? { uidvalidity: String(row.uidvalidity), lastUid: row.last_uid } : null
  }

  async upsert(input: { mailboxId: number; folder: string; uidvalidity: string; lastUid: number }): Promise<void> {
    await db.table('folder_checkpoints')
      .insert({ mailbox_id: input.mailboxId, folder: input.folder, uidvalidity: input.uidvalidity, last_uid: input.lastUid })
      .onConflict(['mailbox_id', 'folder'])
      .merge({ uidvalidity: input.uidvalidity, last_uid: input.lastUid, updated_at: db.raw('now()') })
  }
}
