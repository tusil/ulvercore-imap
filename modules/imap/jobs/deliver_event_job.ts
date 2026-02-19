import imapConfig from '#modules/imap/config/imap'
import { DeliverService } from '#modules/imap/services/deliver_service'
import { DeliveryRepository } from '#modules/imap/repositories/delivery_repository'
import { MessageRepository } from '#modules/imap/repositories/message_repository'
import { DeliveryHttpClient } from '#modules/imap/adapters/delivery/http_client'
import { Queue } from '#modules/imap/adapters/queue/queue'
import { BackoffService } from '#modules/imap/services/backoff'

export default class DeliverEventJob {
  async handle(payload: { ingestedMessageId: number; attempt?: number }) {
    const service = new DeliverService(
      new DeliveryRepository(),
      new MessageRepository(),
      new DeliveryHttpClient(),
      new Queue(),
      new BackoffService(),
      imapConfig
    )

    await service.deliver(payload)
  }
}
