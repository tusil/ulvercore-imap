import { randomUUID } from 'node:crypto'
import { MailboxRepository } from '#modules/imap/repositories/mailbox_repository'
import { CryptoService } from '#modules/imap/services/crypto_service'
import { ImapClient } from '#modules/imap/adapters/imap/imap_client'

export class MailboxService {
  constructor(
    private readonly mailboxRepository: MailboxRepository,
    private readonly cryptoService: CryptoService,
    private readonly imapClient: ImapClient
  ) {}

  list = () => this.mailboxRepository.list()
  get = (id: number) => this.mailboxRepository.getById(id)

  async create(input: any) {
    const mailbox = await this.mailboxRepository.create({
      id: 0,
      tenantId: input.tenantId,
      label: input.label,
      imapHost: input.imapHost,
      imapPort: input.imapPort,
      tls: input.tls,
      authType: input.authType,
      username: input.username,
      passwordEncrypted: this.cryptoService.encrypt(input.password),
      status: 'disabled',
      folders: input.folders?.length ? input.folders : ['INBOX'],
      lastError: null,
      lastConnectedAt: null,
      nextPollAt: null,
    })
    return { ...mailbox, credentialFingerprint: randomUUID() }
  }

  async update(id: number, input: any) {
    return this.mailboxRepository.update(id, {
      tenantId: input.tenantId,
      label: input.label,
      imapHost: input.imapHost,
      imapPort: input.imapPort,
      tls: input.tls,
      authType: input.authType,
      username: input.username,
      ...(input.password ? { passwordEncrypted: this.cryptoService.encrypt(input.password) } : {}),
      folders: input.folders,
    })
  }

  async testConnection(id: number): Promise<void> {
    const mailbox = await this.mailboxRepository.getById(id)
    if (!mailbox) throw new Error('Mailbox not found')
    await this.imapClient.testConnection({
      host: mailbox.imapHost,
      port: mailbox.imapPort,
      tls: mailbox.tls,
      username: mailbox.username,
      password: this.cryptoService.decrypt(mailbox.passwordEncrypted),
    })
    await this.mailboxRepository.setLastConnected(id)
  }

  enable = (id: number) => this.mailboxRepository.setStatus(id, 'active')
  disable = (id: number) => this.mailboxRepository.setStatus(id, 'disabled')
}
