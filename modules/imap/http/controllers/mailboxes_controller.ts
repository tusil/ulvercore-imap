import type { HttpContext } from '@adonisjs/core/http'
import { createMailboxValidator } from '#modules/imap/http/validators/create_mailbox_validator'
import { updateMailboxValidator } from '#modules/imap/http/validators/update_mailbox_validator'
import { MailboxRepository } from '#modules/imap/repositories/mailbox_repository'
import { MailboxService } from '#modules/imap/services/mailbox_service'
import { CryptoService } from '#modules/imap/services/crypto_service'
import { ImapClient } from '#modules/imap/adapters/imap/imap_client'

const mailboxService = new MailboxService(new MailboxRepository(), new CryptoService(process.env.IMAP_CREDENTIALS_KEY || 'change-me'), new ImapClient())

export default class MailboxesController {
  async create({ request, response }: HttpContext) {
    const payload = await request.validateUsing(createMailboxValidator)
    const mailbox = await mailboxService.create(payload)
    return response.created(mailbox)
  }

  async list() {
    return mailboxService.list()
  }

  async show({ params, response }: HttpContext) {
    const mailbox = await mailboxService.get(Number(params.id))
    if (!mailbox) return response.notFound({ message: 'Mailbox not found' })
    return mailbox
  }

  async update({ params, request, response }: HttpContext) {
    const payload = await request.validateUsing(updateMailboxValidator)
    const mailbox = await mailboxService.update(Number(params.id), payload)
    if (!mailbox) return response.notFound({ message: 'Mailbox not found' })
    return mailbox
  }

  async testConnection({ params, response }: HttpContext) {
    await mailboxService.testConnection(Number(params.id))
    return response.ok({ ok: true })
  }

  async enable({ params, response }: HttpContext) {
    await mailboxService.enable(Number(params.id))
    return response.ok({ ok: true })
  }

  async disable({ params, response }: HttpContext) {
    await mailboxService.disable(Number(params.id))
    return response.ok({ ok: true })
  }
}
