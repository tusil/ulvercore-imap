import type { HttpContext } from '@adonisjs/core/http'

export default class HealthController {
  async index({ response }: HttpContext) {
    return response.ok({ module: 'imap', status: 'ok' })
  }
}
