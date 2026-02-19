import env from '#start/env'

const imapConfig = {
  orchestrator: {
    tickSeconds: env.get('IMAP_TICK_SECONDS', 15),
    maxPollJobs: env.get('IMAP_MAX_POLL_JOBS', 30),
  },
  limits: {
    maxConnectionsTotal: env.get('IMAP_MAX_CONNECTIONS_TOTAL', 30),
    maxConnectionsPerHost: env.get('IMAP_MAX_CONNECTIONS_PER_HOST', 5),
    maxConnectionsPerTenant: env.get('IMAP_MAX_CONNECTIONS_PER_TENANT', 3),
  },
  polling: {
    defaultIntervalSeconds: env.get('IMAP_DEFAULT_INTERVAL_SECONDS', 30),
  },
  backoff: {
    authFailedMinutes: env.get('IMAP_AUTH_FAILED_MINUTES', 30),
    transientErrorSeconds: env.get('IMAP_TRANSIENT_ERROR_SECONDS', 30),
  },
  delivery: {
    endpoint: env.get('IMAP_DELIVERY_ENDPOINT', 'http://localhost:3333/internal/imap/events'),
    timeoutMs: env.get('IMAP_DELIVERY_TIMEOUT_MS', 5000),
    maxAttempts: env.get('IMAP_DELIVERY_MAX_ATTEMPTS', 7),
  },
  storage: {
    driver: env.get('IMAP_STORAGE_DRIVER', 'local') as 'local' | 's3',
    localPath: env.get('IMAP_STORAGE_LOCAL_PATH', 'tmp/imap-attachments'),
  },
  security: {
    credentialsEncryptionKeyEnv: env.get('IMAP_CREDENTIALS_KEY', ''),
  },
}

export default imapConfig
