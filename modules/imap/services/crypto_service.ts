import crypto from 'node:crypto'

export class CryptoService {
  constructor(private readonly key: string) {}

  encrypt(value: string): string {
    const hash = crypto.createHash('sha256').update(this.key).digest()
    const iv = crypto.randomBytes(12)
    const cipher = crypto.createCipheriv('aes-256-gcm', hash, iv)
    const ciphertext = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()])
    const tag = cipher.getAuthTag()
    return `${iv.toString('base64')}.${tag.toString('base64')}.${ciphertext.toString('base64')}`
  }

  decrypt(payload: string): string {
    const [ivPart, tagPart, encryptedPart] = payload.split('.')
    const hash = crypto.createHash('sha256').update(this.key).digest()
    const decipher = crypto.createDecipheriv('aes-256-gcm', hash, Buffer.from(ivPart, 'base64'))
    decipher.setAuthTag(Buffer.from(tagPart, 'base64'))
    return Buffer.concat([decipher.update(Buffer.from(encryptedPart, 'base64')), decipher.final()]).toString('utf8')
  }
}
