import { DeliveryRepository } from '#modules/imap/repositories/delivery_repository'

export default class CleanupJob {
  async handle() {
    await new DeliveryRepository().cleanupOlderThan(Number(process.env.IMAP_RETENTION_DAYS || 30))
  }
}
