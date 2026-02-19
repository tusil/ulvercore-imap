import { ImapFlow } from 'imapflow'
import { ImapClientAdapter } from '#modules/imap/types/contracts'
import { toImapModuleError } from '#modules/imap/types/errors'

export class ImapClient implements ImapClientAdapter {
  private async withClient<T>(
    input: { host: string; port: number; tls: boolean; username: string; password: string },
    callback: (client: ImapFlow) => Promise<T>
  ): Promise<T> {
    const client = new ImapFlow({
      host: input.host,
      port: input.port,
      secure: input.tls,
      auth: { user: input.username, pass: input.password },
    })

    try {
      await client.connect()
      return await callback(client)
    } catch (error) {
      throw toImapModuleError(error)
    } finally {
      await client.logout().catch(() => {})
    }
  }

  async testConnection(input: { host: string; port: number; tls: boolean; username: string; password: string }): Promise<void> {
    await this.withClient(input, async () => undefined)
  }

  async searchNewUids(input: { host: string; port: number; tls: boolean; username: string; password: string; folder: string; lastUid: number }): Promise<{ uidvalidity: string; uids: number[] }> {
    return this.withClient(input, async (client) => {
      const lock = await client.getMailboxLock(input.folder)
      try {
        const mailbox = await client.mailboxOpen(input.folder)
        const range = `${input.lastUid + 1}:*`
        const uids = await client.search({ uid: range })
        return { uidvalidity: String(mailbox.uidValidity ?? '0'), uids: uids.map(Number) }
      } finally {
        lock.release()
      }
    })
  }

  async fetchRawMessage(input: { host: string; port: number; tls: boolean; username: string; password: string; folder: string; uid: number }): Promise<{ uidvalidity: string; raw: Buffer }> {
    return this.withClient(input, async (client) => {
      const lock = await client.getMailboxLock(input.folder)
      try {
        const mailbox = await client.mailboxOpen(input.folder)
        const message = await client.download(input.uid, undefined, { uid: true })
        const chunks: Buffer[] = []
        for await (const chunk of message.content) {
          chunks.push(Buffer.from(chunk))
        }
        return { uidvalidity: String(mailbox.uidValidity ?? '0'), raw: Buffer.concat(chunks) }
      } finally {
        lock.release()
      }
    })
  }
}
