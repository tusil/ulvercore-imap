import { EmailEventDTO, ParsedAttachmentDTO } from './dtos.js'

export interface QueueJobPayload {
  [key: string]: unknown
}

export interface QueueAdapter {
  dispatch<T extends QueueJobPayload>(name: string, payload: T, delayMs?: number): Promise<void>
}

export interface LeaseStoreAdapter {
  acquire(key: string, ttlSeconds: number): Promise<boolean>
  renew(key: string, ttlSeconds: number): Promise<void>
  release(key: string): Promise<void>
}

export interface ImapClientAdapter {
  testConnection(input: {
    host: string
    port: number
    tls: boolean
    username: string
    password: string
  }): Promise<void>
  searchNewUids(input: {
    host: string
    port: number
    tls: boolean
    username: string
    password: string
    folder: string
    lastUid: number
  }): Promise<{ uidvalidity: string; uids: number[] }>
  fetchRawMessage(input: {
    host: string
    port: number
    tls: boolean
    username: string
    password: string
    folder: string
    uid: number
  }): Promise<{ uidvalidity: string; raw: Buffer }>
}

export interface MimeParserAdapter {
  parse(raw: Buffer): Promise<{
    messageId: string | null
    inReplyTo: string | null
    references: string[]
    from: string[]
    to: string[]
    cc: string[]
    bcc: string[]
    subject: string | null
    date: string | null
    text: string | null
    html: string | null
    attachments: Array<{
      filename: string
      contentType: string
      size: number
      content: Buffer
    }>
  }>
}

export interface AttachmentStoreAdapter {
  save(input: { tenantId: string; mailboxId: number; attachment: { filename: string; contentType: string; content: Buffer } }): Promise<ParsedAttachmentDTO>
}

export interface DeliveryHttpClientAdapter {
  postEvent(input: { endpoint: string; timeoutMs: number; headers: Record<string, string>; payload: EmailEventDTO }): Promise<void>
}
