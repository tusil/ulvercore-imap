import imapConfig from '#modules/imap/config/imap'
import { OrchestratorService } from '#modules/imap/services/orchestrator'
import { MailboxRepository } from '#modules/imap/repositories/mailbox_repository'
import { Queue } from '#modules/imap/adapters/queue/queue'
import { LimitsService } from '#modules/imap/services/limits'

export default class OrchestratorTickJob {
  async handle() {
    const orchestrator = new OrchestratorService(new MailboxRepository(), new Queue(), new LimitsService(), imapConfig)
    await orchestrator.tick()
  }
}
