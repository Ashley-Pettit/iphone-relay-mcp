// Local SQLite copy of the messages. Several Claude apps may have it open at once.
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const like = (value) => `%${value.replace(/[\\%_]/g, '\\$&')}%`;

/** A phone number or email in one standard form, or null when the value is just a name. */
export function toAddress(value, countryCode) {
  const v = value.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return v.toLowerCase();
  if (!/^\+?[\d\s().-]+$/.test(v)) return null;
  const digits = v.replace(/\D/g, '');
  if (digits.length < 3) return null;
  if (v.startsWith('+')) return `+${digits}`;
  if (digits.startsWith('00')) return `+${digits.slice(2)}`;
  if (!countryCode) return digits;
  if (digits.startsWith('0')) return `+${countryCode}${digits.slice(1)}`;
  if (digits.startsWith(countryCode) && digits.length >= 10) return `+${digits}`;
  return digits; // short codes such as 199 or 0-less service numbers
}

export class Store {
  constructor(dir, { countryCode } = {}) {
    this.countryCode = countryCode;
    this.db = new DatabaseSync(path.join(dir, 'messages.db'));
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA busy_timeout = 5000;
      CREATE TABLE IF NOT EXISTS chats (id TEXT PRIMARY KEY, name TEXT NOT NULL, addresses TEXT NOT NULL, last_at INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY, chat_id TEXT NOT NULL, at INTEGER NOT NULL, from_me INTEGER NOT NULL, text TEXT NOT NULL, state TEXT);
      CREATE INDEX IF NOT EXISTS messages_chat ON messages (chat_id, at);`);
  }

  close() {
    this.db.close();
  }

  transaction(fn) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      fn();
      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }

  #touchChat(id, name, addresses, at) {
    this.db.prepare(`
      INSERT INTO chats VALUES (?1, ?2, ?3, ?4)
      ON CONFLICT (id) DO UPDATE SET last_at = MAX(last_at, ?4),
        name = CASE WHEN ?2 = id THEN name ELSE ?2 END, addresses = CASE WHEN ?3 = '' THEN addresses ELSE ?3 END`).run(id, name, addresses, at);
  }

  /** Save messages from the relay. Safe to repeat: the relay id is the key. */
  saveIncoming(messages) {
    this.transaction(() => {
      for (const m of messages) {
        const fromSender = toAddress(m.sender, this.countryCode);
        const addresses = [...new Set([...m.number.split(/[\n,;]+/), m.sender].map((a) => toAddress(a, this.countryCode)).filter(Boolean))];
        // A contact with several numbers doesn't say which one was used, so that chat goes by name.
        const id = addresses.length === 1 ? addresses[0] : fromSender ?? `name:${m.sender.trim().toLowerCase()}`;
        this.#touchChat(id, fromSender || !m.sender ? id : m.sender.trim(), addresses.join(','), m.at);
        this.db.prepare('INSERT OR IGNORE INTO messages VALUES (?, ?, ?, 0, ?, NULL)').run(m.id, id, m.at, m.text);
      }
    });
  }

  saveOutgoing({ id, chatId, address, text, state, at = Date.now() }) {
    this.transaction(() => {
      this.#touchChat(chatId, chatId, chatId === address ? address : '', at);
      this.db.prepare('INSERT OR REPLACE INTO messages VALUES (?, ?, ?, 1, ?, ?)').run(id, chatId, at, text, state);
    });
  }

  setState(id, state) {
    this.db.prepare('UPDATE messages SET state = ? WHERE id = ? AND from_me = 1').run(state, id);
  }

  unsettled() {
    return this.db.prepare("SELECT id FROM messages WHERE from_me = 1 AND state IN ('waiting', 'collected', 'unknown')").all().map((m) => m.id);
  }

  outgoing(limit) {
    return this.db.prepare(`
      SELECT m.*, c.name FROM messages m JOIN chats c ON c.id = m.chat_id WHERE m.from_me = 1 ORDER BY m.at DESC, m.rowid DESC LIMIT ?`).all(limit);
  }

  stats() {
    return this.db.prepare('SELECT COUNT(*) AS messages, MIN(at) AS oldest, MAX(at) AS newest, (SELECT COUNT(*) FROM chats) AS chats FROM messages').get();
  }

  listChats({ query, limit }) {
    return this.db.prepare(`
      SELECT c.*, (SELECT text FROM messages WHERE chat_id = c.id ORDER BY at DESC, rowid DESC LIMIT 1) AS last_text
      FROM chats c WHERE ?1 IS NULL OR c.name LIKE ?1 ESCAPE '\\' OR c.addresses LIKE ?1 ESCAPE '\\' OR c.id = ?2
      ORDER BY c.last_at DESC LIMIT ?3`).all(query ? like(query) : null, query ? toAddress(query, this.countryCode) ?? query : '', limit);
  }

  /** Chats matching a name, number, email or chat id; the closest kind of match wins. */
  findChats(input) {
    const chats = this.db.prepare('SELECT * FROM chats ORDER BY last_at DESC').all();
    const wanted = input.trim().toLowerCase();
    const address = toAddress(input, this.countryCode);
    const tests = [
      (c) => c.id === wanted || c.id === address,
      (c) => address && c.addresses.split(',').includes(address),
      (c) => c.name.toLowerCase() === wanted,
      (c) => c.name.toLowerCase().includes(wanted),
    ];
    for (const test of tests) {
      const hits = chats.filter(test);
      if (hits.length) return hits;
    }
    return [];
  }

  /** Newest `limit` messages in the window, returned oldest first. */
  getMessages({ chatId, query, after, before, limit }) {
    return this.db.prepare(`
      SELECT m.*, c.name FROM messages m JOIN chats c ON c.id = m.chat_id
      WHERE (?1 IS NULL OR m.chat_id = ?1) AND (?2 IS NULL OR m.text LIKE ?2 ESCAPE '\\') AND (?3 IS NULL OR m.at >= ?3) AND (?4 IS NULL OR m.at < ?4)
      ORDER BY m.at DESC, m.rowid DESC LIMIT ?5`).all(chatId ?? null, query ? like(query) : null, after ?? null, before ?? null, limit).reverse();
  }
}
