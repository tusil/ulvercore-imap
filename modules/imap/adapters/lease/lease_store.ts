import { LeaseStoreAdapter } from '#modules/imap/types/contracts'

const leases = new Map<string, number>()

export class LeaseStore implements LeaseStoreAdapter {
  async acquire(key: string, ttlSeconds: number): Promise<boolean> {
    const now = Date.now()
    const expiresAt = leases.get(key)
    if (expiresAt && expiresAt > now) return false
    leases.set(key, now + ttlSeconds * 1000)
    return true
  }

  async renew(key: string, ttlSeconds: number): Promise<void> {
    leases.set(key, Date.now() + ttlSeconds * 1000)
  }

  async release(key: string): Promise<void> {
    leases.delete(key)
  }
}
