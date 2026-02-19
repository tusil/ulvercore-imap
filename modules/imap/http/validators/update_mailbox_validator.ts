import vine from '@vinejs/vine'

export const updateMailboxValidator = vine.compile(
  vine.object({
    tenantId: vine.string().trim().optional(),
    label: vine.string().trim().optional(),
    imapHost: vine.string().trim().optional(),
    imapPort: vine.number().optional(),
    tls: vine.boolean().optional(),
    authType: vine.enum(['password', 'oauth2'] as const).optional(),
    username: vine.string().trim().optional(),
    password: vine.string().trim().optional(),
    folders: vine.array(vine.string().trim()).optional(),
  })
)
