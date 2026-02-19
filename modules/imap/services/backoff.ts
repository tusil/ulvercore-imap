export class BackoffService {
  transient(attempt: number, baseSeconds: number): number {
    return Math.min(baseSeconds * 2 ** Math.max(0, attempt - 1), 60 * 30)
  }

  authFailure(minutes: number): number {
    return Math.max(60, minutes * 60)
  }
}
