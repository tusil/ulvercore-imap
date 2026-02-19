import { ImapClient } from './imap_client'

export class PollingAdapter {
  constructor(private readonly client: ImapClient) {}

  searchNewUids = this.client.searchNewUids.bind(this.client)
}
