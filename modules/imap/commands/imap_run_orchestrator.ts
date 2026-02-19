import { BaseCommand } from '@adonisjs/core/ace'
import OrchestratorTickJob from '#modules/imap/jobs/orchestrator_tick_job'

export default class ImapRunOrchestrator extends BaseCommand {
  static commandName = 'imap:run-orchestrator'
  static description = 'Run one orchestrator tick immediately'

  async run() {
    await new OrchestratorTickJob().handle()
    this.logger.success('Orchestrator tick completed')
  }
}
