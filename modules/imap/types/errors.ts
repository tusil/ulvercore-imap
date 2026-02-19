export type ImapErrorCode = 'AuthFailed' | 'RateLimited' | 'ConnectionFailed' | 'FolderNotFound' | 'Unknown'

export class ImapModuleError extends Error {
  constructor(
    public readonly code: ImapErrorCode,
    message: string,
    public readonly cause?: unknown
  ) {
    super(message)
    this.name = `Imap${code}Error`
  }
}

export const toImapModuleError = (error: unknown): ImapModuleError => {
  const message = error instanceof Error ? error.message : String(error)

  if (/auth|login|invalid credentials/i.test(message)) {
    return new ImapModuleError('AuthFailed', message, error)
  }
  if (/rate|too many|throttle/i.test(message)) {
    return new ImapModuleError('RateLimited', message, error)
  }
  if (/folder|mailbox does not exist|no such mailbox/i.test(message)) {
    return new ImapModuleError('FolderNotFound', message, error)
  }
  if (/connect|timeout|socket|econn/i.test(message)) {
    return new ImapModuleError('ConnectionFailed', message, error)
  }
  return new ImapModuleError('Unknown', message, error)
}
