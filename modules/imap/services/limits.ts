import { MailboxDTO } from '#modules/imap/types/dtos'

export class LimitsService {
  select(mailboxes: MailboxDTO[], cfg: { maxPollJobs: number; maxConnectionsTotal: number; maxConnectionsPerHost: number; maxConnectionsPerTenant: number }): MailboxDTO[] {
    const hostCount = new Map<string, number>()
    const tenantCount = new Map<string, number>()
    const selected: MailboxDTO[] = []

    for (const mailbox of mailboxes) {
      if (selected.length >= Math.min(cfg.maxPollJobs, cfg.maxConnectionsTotal)) break

      const host = hostCount.get(mailbox.imapHost) ?? 0
      const tenant = tenantCount.get(mailbox.tenantId) ?? 0
      if (host >= cfg.maxConnectionsPerHost || tenant >= cfg.maxConnectionsPerTenant) continue

      selected.push(mailbox)
      hostCount.set(mailbox.imapHost, host + 1)
      tenantCount.set(mailbox.tenantId, tenant + 1)
    }

    return selected
  }
}
