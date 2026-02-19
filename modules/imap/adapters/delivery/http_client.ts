import axios from 'axios'
import { DeliveryHttpClientAdapter } from '#modules/imap/types/contracts'

export class DeliveryHttpClient implements DeliveryHttpClientAdapter {
  async postEvent(input: { endpoint: string; timeoutMs: number; headers: Record<string, string>; payload: any }): Promise<void> {
    await axios.post(input.endpoint, input.payload, {
      timeout: input.timeoutMs,
      headers: input.headers,
    })
  }
}
