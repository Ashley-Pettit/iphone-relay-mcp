// Talks to the Cloudflare relay and keeps the local copy up to date.
export class RelayError extends Error {
  /** `definite` means the relay answered and refused, so nothing was queued. */
  constructor(message, definite) {
    super(message);
    this.definite = definite;
  }
}

export class RelayClient {
  constructor({ url, pcKey }) {
    this.url = url;
    this.key = pcKey;
  }

  async call(path, body = {}) {
    let res;
    try {
      res = await fetch(new URL(path, this.url), {
        method: 'POST',
        headers: { authorization: `Bearer ${this.key}`, 'content-type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(15_000),
      });
    } catch (err) {
      throw new RelayError(`Can't reach the relay (${err.cause?.code ?? err.name}).`, false);
    }
    const data = await res.json().catch(() => null);
    if (!res.ok || !data) throw new RelayError(`The relay answered ${res.status}${data?.error ? `: ${data.error}` : ''}.`, res.status >= 400 && res.status < 500);
    return data;
  }

  /** Save new messages here, then delete them from the relay. Returns when the phone last passed on and checked for messages. */
  async sync(store) {
    let phone = null;
    for (;;) {
      const pulled = await this.call('/pc/pull');
      phone = pulled.phone;
      if (!pulled.messages.length) break;
      store.saveIncoming(pulled.messages);
      await this.call('/pc/ack', { ids: pulled.messages.map((m) => m.id) });
    }
    const open = new Set(store.unsettled());
    if (open.size) {
      for (const m of (await this.call('/pc/outbox')).messages) {
        if (open.has(m.id)) store.setState(m.id, m.state);
      }
    }
    return phone;
  }

  /** Queue once, retrying an unclear failure with the same id so it can't be queued twice. */
  async send(message) {
    try {
      await this.call('/pc/send', message);
    } catch (err) {
      if (err.definite) throw err;
      await this.call('/pc/send', message);
    }
  }
}
