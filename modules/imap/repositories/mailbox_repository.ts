import db from '@adonisjs/lucid/services/db'
import { MailboxDTO, MailboxStatus } from '#modules/imap/types/dtos'

export class MailboxRepository {
  async create(payload: Omit<MailboxDTO, 'id' | 'lastError' | 'lastConnectedAt' | 'nextPollAt'>): Promise<MailboxDTO> {
    const [mailbox] = await db.table('mailboxes').insert({
      tenant_id: payload.tenantId,
      label: payload.label,
      imap_host: payload.imapHost,
      imap_port: payload.imapPort,
      tls: payload.tls,
      auth_type: payload.authType,
      username: payload.username,
      password_encrypted: payload.passwordEncrypted,
      status: payload.status,
    }).returning('*')

    await this.replaceFolders(mailbox.id, payload.folders)
    return this.getById(mailbox.id) as Promise<MailboxDTO>
  }

  async list(): Promise<MailboxDTO[]> {
    const rows = await db.table('mailboxes').orderBy('id', 'desc')
    return Promise.all(rows.map((r) => this.hydrate(r)))
  }

  async getById(id: number): Promise<MailboxDTO | null> {
    const row = await db.table('mailboxes').where('id', id).first()
    return row ? this.hydrate(row) : null
  }

  async update(id: number, payload: Partial<MailboxDTO>): Promise<MailboxDTO | null> {
    await db.table('mailboxes').where('id', id).update({
      tenant_id: payload.tenantId,
      label: payload.label,
      imap_host: payload.imapHost,
      imap_port: payload.imapPort,
      tls: payload.tls,
      auth_type: payload.authType,
      username: payload.username,
      password_encrypted: payload.passwordEncrypted,
      status: payload.status,
      last_error: payload.lastError,
      last_connected_at: payload.lastConnectedAt,
      next_poll_at: payload.nextPollAt,
      updated_at: db.raw('now()'),
    })

    if (payload.folders) {
      await this.replaceFolders(id, payload.folders)
    }

    return this.getById(id)
  }

  async listActive(limit: number): Promise<MailboxDTO[]> {
    const rows = await db.table('mailboxes')
      .where('status', 'active')
      .andWhere((query) => query.whereNull('next_poll_at').orWhere('next_poll_at', '<=', db.raw('now()')))
      .orderBy('id', 'asc')
      .limit(limit)

    return Promise.all(rows.map((r) => this.hydrate(r)))
  }

  async setStatus(id: number, status: MailboxStatus, lastError: string | null = null): Promise<void> {
    await db.table('mailboxes').where('id', id).update({ status, last_error: lastError, updated_at: db.raw('now()') })
  }

  async setLastConnected(id: number): Promise<void> {
    await db.table('mailboxes').where('id', id).update({ last_connected_at: db.raw('now()'), last_error: null })
  }

  private async replaceFolders(mailboxId: number, folders: string[]) {
    await db.table('mailbox_folders').where('mailbox_id', mailboxId).delete()
    if (folders.length) {
      await db.table('mailbox_folders').insert(folders.map((folder) => ({ mailbox_id: mailboxId, folder })))
    }
  }

  private async hydrate(row: any): Promise<MailboxDTO> {
    const foldersRows = await db.table('mailbox_folders').where('mailbox_id', row.id).orderBy('id', 'asc')
    return {
      id: row.id,
      tenantId: row.tenant_id,
      label: row.label,
      imapHost: row.imap_host,
      imapPort: row.imap_port,
      tls: row.tls,
      authType: row.auth_type,
      username: row.username,
      passwordEncrypted: row.password_encrypted,
      status: row.status,
      lastError: row.last_error,
      lastConnectedAt: row.last_connected_at,
      nextPollAt: row.next_poll_at,
      folders: foldersRows.map((f: any) => f.folder),
    }
  }
}
