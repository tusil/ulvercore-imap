import { MailboxRepository } from '#modules/imap/repositories/mailbox_repository'
import { Queue } from '#modules/imap/adapters/queue/queue'
import { LimitsService } from '#modules/imap/services/limits'

export class OrchestratorService {
  constructor(
    private readonly mailboxRepository: MailboxRepository,
    private readonly queue: Queue,
    private readonly limits: LimitsService,
    private readonly config: any
  ) {}

  async tick(): Promise<number> {
    const candidates = await this.mailboxRepository.listActive(this.config.orchestrator.maxPollJobs * 3)
    const selected = this.limits.select(candidates, {
      maxPollJobs: this.config.orchestrator.maxPollJobs,
      maxConnectionsTotal: this.config.limits.maxConnectionsTotal,
      maxConnectionsPerHost: this.config.limits.maxConnectionsPerHost,
      maxConnectionsPerTenant: this.config.limits.maxConnectionsPerTenant,
    })

    for (const mailbox of selected) {
      await this.queue.dispatch('imap.poll_mailbox', { mailboxId: mailbox.id })
    }

    return selected.length
  }
}
