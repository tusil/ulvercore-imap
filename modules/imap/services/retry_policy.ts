import { ImapModuleError } from '#modules/imap/types/errors'

export class RetryPolicyService {
  shouldRetry(error: unknown, attempt: number, maxAttempts: number): boolean {
    if (attempt >= maxAttempts) return false
    if (!(error instanceof ImapModuleError)) return true
    return error.code !== 'AuthFailed'
  }
}
