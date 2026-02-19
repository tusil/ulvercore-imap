import { ImapClient } from '#modules/imap/adapters/imap/imap_client'
import { MimeParser } from '#modules/imap/adapters/parsing/mime_parser'
import { AttachmentStore } from '#modules/imap/adapters/storage/attachment_store'
import { MailboxRepository } from '#modules/imap/repositories/mailbox_repository'
import { CryptoService } from '#modules/imap/services/crypto_service'
import { IngestService } from '#modules/imap/services/ingest_service'

export class FetchService {
  constructor(
    private readonly mailboxRepository: MailboxRepository,
    private readonly imapClient: ImapClient,
    private readonly mimeParser: MimeParser,
    private readonly attachmentStore: AttachmentStore,
    private readonly cryptoService: CryptoService,
    private readonly ingestService: IngestService
  ) {}

  async fetchOne(input: { mailboxId: number; folder: string; uid: number }) {
    const mailbox = await this.mailboxRepository.getById(input.mailboxId)
    if (!mailbox) throw new Error('Mailbox not found')

    const password = this.cryptoService.decrypt(mailbox.passwordEncrypted)
    const fetched = await this.imapClient.fetchRawMessage({
      host: mailbox.imapHost,
      port: mailbox.imapPort,
      tls: mailbox.tls,
      username: mailbox.username,
      password,
      folder: input.folder,
      uid: input.uid,
    })

    const parsed = await this.mimeParser.parse(fetched.raw)
    const attachments = []
    for (const attachment of parsed.attachments) {
      attachments.push(await this.attachmentStore.save({ tenantId: mailbox.tenantId, mailboxId: mailbox.id, attachment }))
    }

    return this.ingestService.ingest({
      mailboxId: mailbox.id,
      tenantId: mailbox.tenantId,
      folder: input.folder,
      uid: input.uid,
      uidvalidity: fetched.uidvalidity,
      messageId: parsed.messageId,
      inReplyTo: parsed.inReplyTo,
      references: parsed.references,
      from: parsed.from,
      to: parsed.to,
      cc: parsed.cc,
      bcc: parsed.bcc,
      subject: parsed.subject,
      date: parsed.date,
      text: parsed.text,
      html: parsed.html,
      attachments,
      receivedAt: new Date().toISOString(),
    })
  }
}
