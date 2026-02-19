import { BaseCommand, flags } from '@adonisjs/core/ace'
import { MailboxService } from '#modules/imap/services/mailbox_service'
import { MailboxRepository } from '#modules/imap/repositories/mailbox_repository'
import { CryptoService } from '#modules/imap/services/crypto_service'
import { ImapClient } from '#modules/imap/adapters/imap/imap_client'

export default class ImapTestConnection extends BaseCommand {
  static commandName = 'imap:test-connection'
  static description = 'Test connection for a mailbox id'

  @flags.number({ description: 'Mailbox id' })
  declare mailboxId: number

  async run() {
    const service = new MailboxService(new MailboxRepository(), new CryptoService(process.env.IMAP_CREDENTIALS_KEY || 'change-me'), new ImapClient())
    await service.testConnection(this.mailboxId)
    this.logger.success(`Mailbox ${this.mailboxId} connected successfully`)
  }
}
