# IMAP Module (AdonisJS v6)

This module provides mailbox CRUD, polling-based ingestion, MIME parsing, attachment storage, and outbound event delivery.

## Setup

1. Add provider to app providers list:
   - `#modules/imap/providers/imap_provider`
2. Import module routes from `start/routes.ts`:
   - `import '#modules/imap/start/routes'`
3. Run migrations under `modules/imap/database/migrations`.

## Environment variables

- `IMAP_CREDENTIALS_KEY`
- `IMAP_TICK_SECONDS`
- `IMAP_MAX_POLL_JOBS`
- `IMAP_MAX_CONNECTIONS_TOTAL`
- `IMAP_MAX_CONNECTIONS_PER_HOST`
- `IMAP_MAX_CONNECTIONS_PER_TENANT`
- `IMAP_DEFAULT_INTERVAL_SECONDS`
- `IMAP_AUTH_FAILED_MINUTES`
- `IMAP_TRANSIENT_ERROR_SECONDS`
- `IMAP_DELIVERY_ENDPOINT`
- `IMAP_DELIVERY_TIMEOUT_MS`
- `IMAP_DELIVERY_MAX_ATTEMPTS`
- `IMAP_STORAGE_DRIVER`
- `IMAP_STORAGE_LOCAL_PATH`

## Running

- Scheduler tick: queue `imap.orchestrator_tick` every `IMAP_TICK_SECONDS`.
- Worker handles jobs:
  - `imap.poll_mailbox`
  - `imap.fetch_message`
  - `imap.deliver_event`
  - `imap.cleanup`

## Commands

- `node ace imap:test-connection --mailbox-id=<id>`
- `node ace imap:run-orchestrator`

## Notes

- Polling is primary for MVP.
- `adapters/imap/idle_loop.ts` is scaffold-only for future IDLE runtime.
- Credentials are encrypted at rest and decrypted only at connect/fetch time.
