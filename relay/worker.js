// Private mailbox between one iPhone and one computer.
// The phone drops off new messages and collects messages to send; the computer does the reverse.
// Messages are deleted from here as soon as the computer has saved them.
import { DurableObject } from 'cloudflare:workers';
import { setupPage } from './setup-page.js';

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const INBOX_DAYS = 30; // not collected by the computer for this long -> dropped
const OUTBOX_DAYS = 7; // how long send results are kept
const MAX_INBOX = 10_000;
const MAX_TEXT = 10_000;
const MAX_BODY = 64 * 1024;
const REPEAT_WINDOW = 30_000; // one message can set off several phone automations

const json = (value, status = 200) => Response.json(value, { status, headers: { 'cache-control': 'no-store' } });
const sha256 = (s) => crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));

async function sameSecret(given, expected) {
  if (!given || !expected) return false;
  const [a, b] = await Promise.all([sha256(given), sha256(expected)]);
  return crypto.subtle.timingSafeEqual(a, b);
}

const asText = (v) => (v == null ? '' : String(v)).trim();

/** A shortcut built by hand or by AI may name its fields slightly differently. */
function pick(body, names) {
  const fields = Object.entries(body).map(([k, v]) => [k.trim().toLowerCase(), asText(v)]);
  for (const name of names) {
    const hit = fields.find(([k, v]) => k === name && v);
    if (hit) return hit[1];
  }
  return '';
}

// The phone's addresses carry its key (/p/<key>/in), so there is only one thing to paste into Shortcuts.
const PHONE_ROUTES = {
  in: { method: 'receive', verbs: ['POST'] },
  next: { method: 'next', verbs: ['GET', 'POST'] },
  status: { method: 'status', verbs: ['GET'] },
};

const PC_ROUTES = {
  '/pc/pull': 'pull',
  '/pc/ack': 'ack',
  '/pc/send': 'queue',
  '/pc/outbox': 'outbox',
  '/pc/cancel': 'cancel',
};

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/setup' && request.method === 'GET') return setupPage();
    const [, phoneKey, phoneRoute] = /^\/p\/([^/]+)\/([a-z]+)$/.exec(pathname) ?? [];
    let route = null;
    if (phoneRoute && Object.hasOwn(PHONE_ROUTES, phoneRoute)) route = PHONE_ROUTES[phoneRoute];
    else if (Object.hasOwn(PC_ROUTES, pathname)) route = { method: PC_ROUTES[pathname], verbs: ['POST'] };
    if (!route) return json({ error: 'not found' }, 404);

    // Separate keys, so the one stored in the iPhone shortcut can't queue messages or read the inbox.
    const key = phoneKey ?? /^Bearer (.+)$/.exec(request.headers.get('authorization') ?? '')?.[1];
    if (!(await sameSecret(key, phoneKey ? env.PHONE_KEY : env.PC_KEY))) return json({ error: 'wrong or missing key' }, 401);
    if (!route.verbs.includes(request.method)) return json({ error: `use ${route.verbs[0]}` }, 405);

    const raw = await request.text();
    if (raw.length > MAX_BODY) return json({ error: 'too large' }, 413);
    let body = {};
    if (raw.trim()) {
      try {
        body = JSON.parse(raw);
      } catch {
        return json({ error: 'body must be JSON' }, 400);
      }
      if (body === null || typeof body !== 'object' || Array.isArray(body)) return json({ error: 'body must be a JSON object' }, 400);
    }
    const { status = 200, ...result } = await env.RELAY.getByName('main')[route.method](body);
    return json(result, status);
  },
};

export class Relay extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS inbox (id TEXT PRIMARY KEY, at INTEGER NOT NULL, sender TEXT NOT NULL, number TEXT NOT NULL, text TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS recent (hash TEXT PRIMARY KEY, at INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS outbox (
        id TEXT PRIMARY KEY, at INTEGER NOT NULL, expires INTEGER NOT NULL, recipient TEXT NOT NULL, text TEXT NOT NULL,
        state TEXT NOT NULL, changed INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS seen (who TEXT PRIMARY KEY, at INTEGER NOT NULL);`);
  }

  rows(query, ...args) {
    return this.sql.exec(query, ...args).toArray();
  }

  async alarm() {
    this.tidy();
    if (['inbox', 'outbox', 'recent'].some((t) => this.rows(`SELECT 1 FROM ${t} LIMIT 1`).length)) {
      await this.ctx.storage.setAlarm(Date.now() + DAY);
    }
  }

  async scheduleTidy() {
    if ((await this.ctx.storage.getAlarm()) == null) await this.ctx.storage.setAlarm(Date.now() + DAY);
  }

  tidy() {
    const now = Date.now();
    this.sql.exec('DELETE FROM inbox WHERE at < ?', now - INBOX_DAYS * DAY);
    this.sql.exec('DELETE FROM recent WHERE at < ?', now - REPEAT_WINDOW);
    // The wording is wiped as soon as a message can no longer be sent.
    this.sql.exec("UPDATE outbox SET state = 'expired', text = '', changed = ? WHERE state = 'waiting' AND expires <= ?", now, now);
    this.sql.exec("DELETE FROM outbox WHERE state != 'waiting' AND changed < ?", now - OUTBOX_DAYS * DAY);
  }

  phoneDid(what, at = Date.now()) {
    this.sql.exec('INSERT OR REPLACE INTO seen VALUES (?, ?)', what, at);
  }

  /** When the phone last passed on a message and last checked for one to send. */
  status() {
    const seen = Object.fromEntries(this.rows('SELECT who, at FROM seen').map((r) => [r.who, r.at]));
    // What was missing from the latest delivery, so the phone guide can say what to fix.
    const problem = (seen.noText ?? 0) > (seen.received ?? 0) ? 'text' : seen.received && seen.noSender === seen.received ? 'sender' : null;
    return { received: seen.received ?? null, checked: seen.checked ?? null, problem };
  }

  // ---- phone side ---------------------------------------------------------------

  async receive(body) {
    const text = pick(body, ['text', 'content', 'message', 'body']).slice(0, MAX_TEXT);
    const number = pick(body, ['number', 'phone']).slice(0, 200);
    const named = pick(body, ['sender', 'from', 'name']).slice(0, 200);
    if (!text) {
      this.phoneDid('noText');
      return { status: 400, error: '"text" is empty' };
    }
    // Better to keep a text with no name than to lose it.
    const sender = named || number ? named : 'Unknown sender';

    const now = Date.now();
    this.phoneDid('received', now);
    if (!named && !number) this.phoneDid('noSender', now);
    const hash = [...new Uint8Array(await sha256(JSON.stringify([sender, number, text])))].map((b) => b.toString(16).padStart(2, '0')).join('');
    await this.scheduleTidy();
    this.tidy();
    if (this.rows('SELECT 1 FROM recent WHERE hash = ?', hash).length) return { ok: true, repeat: true };
    if (this.rows('SELECT COUNT(*) AS n FROM inbox')[0].n >= MAX_INBOX) return { status: 507, error: 'mailbox full' };
    this.sql.exec('INSERT INTO recent VALUES (?, ?)', hash, now);
    this.sql.exec('INSERT INTO inbox VALUES (?, ?, ?, ?, ?)', crypto.randomUUID(), now, sender, number, text);
    return { ok: true };
  }

  /** Hand over the next message once only: a lost reply means an unsent message, never a double text. */
  next() {
    this.phoneDid('checked');
    this.tidy();
    const m = this.rows("SELECT id, recipient, text FROM outbox WHERE state = 'waiting' ORDER BY at, rowid LIMIT 1")[0];
    if (!m) return {};
    this.sql.exec("UPDATE outbox SET state = 'collected', text = '', changed = ? WHERE id = ?", Date.now(), m.id);
    // Shortcuts is fussy about capitals, and the iPhone keyboard likes to add them.
    return { to: m.recipient, text: m.text, To: m.recipient, Text: m.text };
  }

  // ---- computer side ------------------------------------------------------------

  pull() {
    this.tidy();
    const messages = this.rows('SELECT id, at, sender, number, text FROM inbox ORDER BY at, rowid LIMIT 200');
    return { messages, phone: this.status() };
  }

  ack(body) {
    if (!Array.isArray(body.ids)) return { status: 400, error: '"ids" must be a list' };
    for (const id of body.ids) this.sql.exec('DELETE FROM inbox WHERE id = ?', asText(id));
    return { ok: true };
  }

  async queue(body) {
    const id = asText(body.id);
    const to = asText(body.to);
    const text = asText(body.text);
    const minutes = Number(body.minutes);
    if (!id || !to || !text || text.length > MAX_TEXT || !(minutes > 0 && minutes <= 1440)) return { status: 400, error: 'invalid message' };
    await this.scheduleTidy();
    const now = Date.now();
    // Same id twice (a retried request) queues once.
    this.sql.exec("INSERT OR IGNORE INTO outbox VALUES (?, ?, ?, ?, ?, 'waiting', ?)", id, now, now + minutes * MINUTE, to, text, now);
    return { ok: true };
  }

  outbox() {
    this.tidy();
    return { messages: this.rows('SELECT id, at, expires, recipient, state, changed FROM outbox ORDER BY at, rowid') };
  }

  cancel(body) {
    const id = asText(body.id);
    this.tidy();
    this.sql.exec("UPDATE outbox SET state = 'cancelled', text = '', changed = ? WHERE id = ? AND state = 'waiting'", Date.now(), id);
    return { state: this.rows('SELECT state FROM outbox WHERE id = ?', id)[0]?.state ?? null };
  }
}
