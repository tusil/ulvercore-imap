import { QueueAdapter, QueueJobPayload } from '#modules/imap/types/contracts'

export class Queue implements QueueAdapter {
  async dispatch<T extends QueueJobPayload>(name: string, payload: T, _delayMs = 0): Promise<void> {
    // Replace with BullMQ/Redis adapter in production.
    // Keeping side effect explicit for local runner.
    console.info(`[imap.queue] dispatch ${name}`, { keys: Object.keys(payload) })
  }
}
