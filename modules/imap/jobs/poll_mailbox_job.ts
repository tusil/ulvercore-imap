import imapConfig from '#modules/imap/config/imap'
import { LeaseStore } from '#modules/imap/adapters/lease/lease_store'
import { MailboxRepository } from '#modules/imap/repositories/mailbox_repository'
import { CheckpointRepository } from '#modules/imap/repositories/checkpoint_repository'
import { Queue } from '#modules/imap/adapters/queue/queue'
import { CryptoService } from '#modules/imap/services/crypto_service'
import { ImapClient } from '#modules/imap/adapters/imap/imap_client'
import { BackoffService } from '#modules/imap/services/backoff'

export default class PollMailboxJob {
  async handle(payload: { mailboxId: number }) {
    const lease = new LeaseStore()
    const key = `imap:mailbox:${payload.mailboxId}`
    const acquired = await lease.acquire(key, 120)
    if (!acquired) return

    const mailboxRepository = new MailboxRepository()
    const checkpointRepository = new CheckpointRepository()
    const queue = new Queue()
    const mailbox = await mailboxRepository.getById(payload.mailboxId)
    if (!mailbox) return

    try {
      const password = new CryptoService(imapConfig.security.credentialsEncryptionKeyEnv || 'change-me').decrypt(mailbox.passwordEncrypted)
      for (const folder of mailbox.folders) {
        const checkpoint = await checkpointRepository.get(mailbox.id, folder)
        const search = await new ImapClient().searchNewUids({
          host: mailbox.imapHost,
          port: mailbox.imapPort,
          tls: mailbox.tls,
          username: mailbox.username,
          password,
          folder,
          lastUid: checkpoint?.lastUid ?? 0,
        })

        let maxUid = checkpoint?.lastUid ?? 0
        for (const uid of search.uids) {
          await queue.dispatch('imap.fetch_message', { mailboxId: mailbox.id, folder, uid, uidvalidity: search.uidvalidity })
          maxUid = Math.max(maxUid, uid)
        }

        await checkpointRepository.upsert({
          mailboxId: mailbox.id,
          folder,
          uidvalidity: search.uidvalidity,
          lastUid: maxUid,
        })
      }

      await mailboxRepository.update(mailbox.id, { nextPollAt: new Date(Date.now() + imapConfig.polling.defaultIntervalSeconds * 1000) })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'poll failed'
      const delay = new BackoffService().transient(1, imapConfig.backoff.transientErrorSeconds)
      await mailboxRepository.update(mailbox.id, {
        status: /auth/i.test(message) ? 'error' : mailbox.status,
        lastError: message,
        nextPollAt: new Date(Date.now() + delay * 1000),
      })
    } finally {
      await lease.release(key)
    }
  }
}
