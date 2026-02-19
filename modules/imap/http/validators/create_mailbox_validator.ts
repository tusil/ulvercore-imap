import vine from '@vinejs/vine'

export const createMailboxValidator = vine.compile(
  vine.object({
    tenantId: vine.string().trim(),
    label: vine.string().trim(),
    imapHost: vine.string().trim(),
    imapPort: vine.number(),
    tls: vine.boolean(),
    authType: vine.enum(['password', 'oauth2'] as const),
    username: vine.string().trim(),
    password: vine.string().trim(),
    folders: vine.array(vine.string().trim()).optional(),
  })
)
