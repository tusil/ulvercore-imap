import db from '@adonisjs/lucid/services/db'

export class DeliveryRepository {
  async recordAttempt(input: { ingestedMessageId: number; endpoint: string; status: 'pending' | 'success' | 'failed'; attempt: number; lastError?: string | null }) {
    await db.table('deliveries').insert({
      ingested_message_id: input.ingestedMessageId,
      endpoint: input.endpoint,
      status: input.status,
      attempts: input.attempt,
      last_error: input.lastError ?? null,
    })
  }

  async markSuccess(id: number, attempt: number): Promise<void> {
    await db.table('deliveries').where('id', id).update({ status: 'success', attempts: attempt, last_error: null, updated_at: db.raw('now()') })
  }

  async markFailure(id: number, attempt: number, error: string): Promise<void> {
    await db.table('deliveries').where('id', id).update({ status: 'failed', attempts: attempt, last_error: error, updated_at: db.raw('now()') })
  }

  async cleanupOlderThan(days: number): Promise<number> {
    return db.table('deliveries').where('created_at', '<', db.raw(`now() - interval '${days} day'`)).delete()
  }
}
