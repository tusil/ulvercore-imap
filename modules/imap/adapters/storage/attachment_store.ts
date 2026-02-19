import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { AttachmentStoreAdapter } from '#modules/imap/types/contracts'

export class AttachmentStore implements AttachmentStoreAdapter {
  constructor(private readonly localPath: string) {}

  async save(input: { tenantId: string; mailboxId: number; attachment: { filename: string; contentType: string; content: Buffer } }) {
    const key = `${input.tenantId}/${input.mailboxId}/${randomUUID()}-${input.attachment.filename}`
    const fullPath = path.join(this.localPath, key)
    await mkdir(path.dirname(fullPath), { recursive: true })
    await writeFile(fullPath, input.attachment.content)

    return {
      filename: input.attachment.filename,
      contentType: input.attachment.contentType,
      size: input.attachment.content.length,
      key,
      url: `/imap/attachments/${key}`,
    }
  }
}
