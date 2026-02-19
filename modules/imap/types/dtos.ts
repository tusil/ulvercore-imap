export type MailboxStatus = 'active' | 'disabled' | 'error'
export type AuthType = 'password' | 'oauth2'

export interface MailboxDTO {
  id: number
  tenantId: string
  label: string
  imapHost: string
  imapPort: number
  tls: boolean
  authType: AuthType
  username: string
  passwordEncrypted: string
  status: MailboxStatus
  lastError: string | null
  lastConnectedAt: Date | null
  nextPollAt: Date | null
  folders: string[]
}

export interface CheckpointDTO {
  mailboxId: number
  folder: string
  uidvalidity: string
  lastUid: number
}

export interface ParsedAttachmentDTO {
  filename: string
  contentType: string
  size: number
  key: string
  url: string
}

export interface EmailEventDTO {
  eventId: string
  mailboxId: number
  tenantId: string
  folder: string
  uid: number
  uidvalidity: string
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
  attachments: ParsedAttachmentDTO[]
  receivedAt: string
}

export interface DeliveryPayloadDTO {
  event: EmailEventDTO
  attempt: number
}
