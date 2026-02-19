import { FetchService } from '#modules/imap/services/fetch_service'
import { MailboxRepository } from '#modules/imap/repositories/mailbox_repository'
import { ImapClient } from '#modules/imap/adapters/imap/imap_client'
import { MimeParser } from '#modules/imap/adapters/parsing/mime_parser'
import { AttachmentStore } from '#modules/imap/adapters/storage/attachment_store'
import { CryptoService } from '#modules/imap/services/crypto_service'
import { IngestService } from '#modules/imap/services/ingest_service'
import { MessageRepository } from '#modules/imap/repositories/message_repository'
import { Queue } from '#modules/imap/adapters/queue/queue'

export default class FetchMessageJob {
  async handle(payload: { mailboxId: number; folder: string; uid: number }) {
    const service = new FetchService(
      new MailboxRepository(),
      new ImapClient(),
      new MimeParser(),
      new AttachmentStore(process.env.IMAP_STORAGE_LOCAL_PATH || 'tmp/imap-attachments'),
      new CryptoService(process.env.IMAP_CREDENTIALS_KEY || 'change-me'),
      new IngestService(new MessageRepository(), new Queue())
    )

    await service.fetchOne(payload)
  }
}
