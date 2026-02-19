import { DeliveryRepository } from '#modules/imap/repositories/delivery_repository'
import { MessageRepository } from '#modules/imap/repositories/message_repository'
import { DeliveryHttpClient } from '#modules/imap/adapters/delivery/http_client'
import { Queue } from '#modules/imap/adapters/queue/queue'
import { BackoffService } from '#modules/imap/services/backoff'

export class DeliverService {
  constructor(
    private readonly deliveryRepository: DeliveryRepository,
    private readonly messageRepository: MessageRepository,
    private readonly httpClient: DeliveryHttpClient,
    private readonly queue: Queue,
    private readonly backoff: BackoffService,
    private readonly config: any
  ) {}

  async deliver(input: { ingestedMessageId: number; attempt?: number }) {
    const attempt = input.attempt ?? 1
    const event = await this.messageRepository.findEventById(input.ingestedMessageId)
    if (!event) return

    await this.deliveryRepository.recordAttempt({
      ingestedMessageId: input.ingestedMessageId,
      endpoint: this.config.delivery.endpoint,
      status: 'pending',
      attempt,
    })

    try {
      await this.httpClient.postEvent({
        endpoint: this.config.delivery.endpoint,
        timeoutMs: this.config.delivery.timeoutMs,
        headers: {
          'X-Event-Id': event.eventId,
          'X-Tenant-Id': event.tenantId,
        },
        payload: event,
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'delivery failed'
      await this.deliveryRepository.recordAttempt({
        ingestedMessageId: input.ingestedMessageId,
        endpoint: this.config.delivery.endpoint,
        status: 'failed',
        attempt,
        lastError: message,
      })
      if (attempt < this.config.delivery.maxAttempts) {
        const delay = this.backoff.transient(attempt, Math.ceil(this.config.backoff.transientErrorSeconds / 2))
        await this.queue.dispatch('imap.deliver_event', { ingestedMessageId: input.ingestedMessageId, attempt: attempt + 1 }, delay * 1000)
      }
      return
    }

    await this.deliveryRepository.recordAttempt({
      ingestedMessageId: input.ingestedMessageId,
      endpoint: this.config.delivery.endpoint,
      status: 'success',
      attempt,
    })
  }
}
