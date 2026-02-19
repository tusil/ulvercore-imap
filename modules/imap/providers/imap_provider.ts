import type { ApplicationService } from '@adonisjs/core/types'
import imapConfig from '#modules/imap/config/imap'
import { Queue } from '#modules/imap/adapters/queue/queue'
import { LeaseStore } from '#modules/imap/adapters/lease/lease_store'
import { ImapClient } from '#modules/imap/adapters/imap/imap_client'
import { MimeParser } from '#modules/imap/adapters/parsing/mime_parser'
import { AttachmentStore } from '#modules/imap/adapters/storage/attachment_store'
import { DeliveryHttpClient } from '#modules/imap/adapters/delivery/http_client'
import { CryptoService } from '#modules/imap/services/crypto_service'

export default class ImapProvider {
  constructor(protected app: ApplicationService) {}

  register() {
    this.app.container.singleton('imap.config', () => imapConfig)
    this.app.container.singleton('imap.queue', () => new Queue())
    this.app.container.singleton('imap.lease', () => new LeaseStore())
    this.app.container.singleton('imap.client', () => new ImapClient())
    this.app.container.singleton('imap.mime_parser', () => new MimeParser())
    this.app.container.singleton('imap.attachment_store', () => new AttachmentStore(imapConfig.storage.localPath))
    this.app.container.singleton('imap.delivery_client', () => new DeliveryHttpClient())
    this.app.container.singleton('imap.crypto', () => new CryptoService(imapConfig.security.credentialsEncryptionKeyEnv || 'change-me'))
  }
}
