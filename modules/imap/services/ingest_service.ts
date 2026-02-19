import { randomUUID } from 'node:crypto'
import { MessageRepository } from '#modules/imap/repositories/message_repository'
import { Queue } from '#modules/imap/adapters/queue/queue'
import { EmailEventDTO } from '#modules/imap/types/dtos'

export class IngestService {
  constructor(private readonly messageRepository: MessageRepository, private readonly queue: Queue) {}

  async ingest(event: Omit<EmailEventDTO, 'eventId'>): Promise<{ created: boolean }> {
    const normalized: EmailEventDTO = { ...event, eventId: randomUUID() }
    const result = await this.messageRepository.createIfNotExists({
      mailboxId: normalized.mailboxId,
      folder: normalized.folder,
      uidvalidity: normalized.uidvalidity,
      uid: normalized.uid,
      event: normalized,
    })

    if (result.created) {
      await this.queue.dispatch('imap.deliver_event', { ingestedMessageId: result.id })
    }

    return { created: result.created }
  }
}
