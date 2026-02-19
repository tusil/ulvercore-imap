import { simpleParser } from 'mailparser'
import { MimeParserAdapter } from '#modules/imap/types/contracts'

export class MimeParser implements MimeParserAdapter {
  async parse(raw: Buffer) {
    const parsed = await simpleParser(raw)
    return {
      messageId: parsed.messageId ?? null,
      inReplyTo: parsed.inReplyTo ?? null,
      references: parsed.references ? [parsed.references].flat() : [],
      from: parsed.from?.value.map((v) => v.address || '').filter(Boolean) ?? [],
      to: parsed.to?.value.map((v) => v.address || '').filter(Boolean) ?? [],
      cc: parsed.cc?.value.map((v) => v.address || '').filter(Boolean) ?? [],
      bcc: parsed.bcc?.value.map((v) => v.address || '').filter(Boolean) ?? [],
      subject: parsed.subject ?? null,
      date: parsed.date?.toISOString() ?? null,
      text: parsed.text ?? null,
      html: typeof parsed.html === 'string' ? parsed.html : null,
      attachments: parsed.attachments.map((a) => ({
        filename: a.filename || 'attachment.bin',
        contentType: a.contentType,
        size: a.size,
        content: a.content,
      })),
    }
  }
}
