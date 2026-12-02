// End to end: the real relay running locally, a pretend phone, and the real MCP server. Made-up people only.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { unstable_startWorker as startWorker } from 'wrangler';
import { toAddress } from '../src/store.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'iphone-relay-'));
let relay;
let url;
let client;

before(async () => {
  relay = await startWorker({
    config: path.join(root, 'wrangler.jsonc'),
    bindings: { PHONE_KEY: { type: 'plain_text', value: 'phone-test' }, PC_KEY: { type: 'plain_text', value: 'pc-test' } },
    dev: { server: { hostname: '127.0.0.1', port: 0 }, inspector: false, persist: path.join(dir, 'relay'), logLevel: 'error', watch: false },
  });
  url = (await relay.url).origin;
  fs.writeFileSync(path.join(dir, 'config.json'), JSON.stringify({ url, pcKey: 'pc-test', phoneKey: 'phone-test', countryCode: '44' }));
  client = new Client({ name: 'test', version: '1' });
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [path.join(root, 'src', 'server.js')], env: { ...process.env, IPHONE_RELAY_DIR: dir } }));
});

after(async () => {
  await client?.close();
  await relay?.dispose();
  fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

const phone = (route, body, key = 'phone-test') => request(`/p/${key}/${route}`, { method: body ? 'POST' : 'GET', body: body && JSON.stringify(body) });
const post = (route, body, key = 'pc-test') => request(route, { method: 'POST', headers: key ? { authorization: `Bearer ${key}` } : {}, body: body && JSON.stringify(body) });

async function request(route, init) {
  const res = await fetch(url + route, init);
  return { status: res.status, ...(await res.json()) };
}

async function tool(name, args = {}) {
  const res = await client.callTool({ name, arguments: args });
  return { text: res.content[0].text, isError: !!res.isError };
}

const queuedId = (t) => /Id: (\S+)/.exec(t)[1];

test('puts phone numbers in one form', () => {
  assert.equal(toAddress('07700 900001', '44'), '+447700900001');
  assert.equal(toAddress('+44 7700 900001', '44'), '+447700900001');
  assert.equal(toAddress('447700900001', '44'), '+447700900001');
  assert.equal(toAddress('0011', '44'), '+11');
  assert.equal(toAddress('199', '44'), '199');
  assert.equal(toAddress('Alice@Example.com', '44'), 'alice@example.com');
  assert.equal(toAddress('Alice', '44'), null);
});

test('each key only opens its own side', async () => {
  assert.equal((await phone('in', { sender: 'x', text: 'x' }, 'wrong')).status, 401);
  assert.equal((await post('/pc/pull', {}, 'phone-test')).status, 401);
  assert.equal((await post('/pc/send', {}, 'phone-test')).status, 401);
  assert.equal((await phone('next', null, 'pc-test')).status, 401);
  assert.equal((await post('/toString', {})).status, 404);
  assert.equal((await phone('constructor')).status, 404);
  assert.equal((await phone('in')).status, 405);
  assert.equal((await fetch(`${url}/pc/pull`)).status, 401);
  const page = await fetch(`${url}/setup`);
  assert.equal(page.status, 200);
  assert.doesNotMatch(await page.text(), /phone-test|pc-test/);
});

test('reads messages the phone passes on, then clears them from the relay', async () => {
  assert.match((await tool('iphone_status')).text, /passed on a message: never/);
  assert.equal((await phone('status')).received, null);
  await phone('in', { sender: 'Alice Example', number: '07700 900001', text: 'Lunch on Friday?' });
  await phone('in', { sender: '+44 7700 900001', text: 'Say 12:30' });
  await phone('in', { sender: 'Bob Example', number: '07700 900002\n07700 900003', text: 'Who has the keys? 100%' });
  assert.equal((await phone('in', { sender: 'Bob Example', number: '07700 900002\n07700 900003', text: 'Who has the keys? 100%' })).repeat, true);
  assert.equal((await phone('in', { sender: 'Bob', text: ' ' })).status, 400);

  const all = await tool('iphone_read_messages');
  assert.equal(all.text.split('\n').length, 3);
  const alice = await tool('iphone_read_messages', { chat: 'alice' });
  assert.match(alice.text, /Alice Example: Lunch on Friday\?\n.*Alice Example: Say 12:30/);
  assert.equal((await tool('iphone_search_messages', { query: '0%' })).text.split('\n').length, 1);
  assert.match((await tool('iphone_list_chats')).text, /Bob Example - id name:bob example/);
  assert.deepEqual((await post('/pc/pull')).messages, []);
  assert.match((await tool('iphone_status')).text, /passed on a message: 20.*\n.*to send: never/);
  assert.ok((await phone('status')).received);
});

test('copes with a shortcut that is slightly wrong, and says what is missing', async () => {
  assert.equal((await phone('status')).problem, 'text'); // the blank message in the test above
  assert.equal((await phone('in', { From: 'Cara Example', Message: 'Different field names' })).status, 200);
  assert.equal((await phone('status')).problem, null);
  assert.equal((await phone('in', { sender: '', text: 'No name on this' })).status, 200);
  assert.equal((await phone('status')).problem, 'sender');
  const read = (await tool('iphone_read_messages', { limit: 2 })).text;
  assert.match(read, /Cara Example: Different field names\n.*Unknown sender: No name on this/);
  assert.ok((await tool('iphone_send_message', { to: 'Unknown sender', message: 'Hi' })).isError);
});

test('queues a message, and hands it to the phone once', async () => {
  const queued = await tool('iphone_send_message', { to: 'alice example', message: 'See you then' });
  assert.match(queued.text, /Queued for Alice Example \(\+447700900001\)\. Not sent yet/);
  const id = queuedId(queued.text);
  assert.match((await tool('iphone_outbox')).text, /waiting for the phone/);

  // Two automations checking in together must not both get it.
  const got = await Promise.all([phone('next'), phone('next')]);
  assert.deepEqual(got.filter((m) => m.text), [{ status: 200, to: '+447700900001', text: 'See you then', To: '+447700900001', Text: 'See you then' }]);
  assert.match((await tool('iphone_outbox')).text, /picked it up/);
  assert.equal((await tool('iphone_cancel_message', { id })).isError, true);

  assert.match((await tool('iphone_read_messages', { chat: 'Alice' })).text, /Me: See you then$/);
});

test('asks rather than guessing who to text', async () => {
  const bob = await tool('iphone_send_message', { to: 'Bob Example', message: 'Hi' });
  assert.ok(bob.isError);
  assert.match(bob.text, /several numbers.*\+447700900002, \+447700900003/);
  assert.ok((await tool('iphone_send_message', { to: 'Nobody', message: 'Hi' })).isError);
  assert.match((await tool('iphone_send_message', { to: 'example', message: 'Hi' })).text, /matches several chats/);
  assert.deepEqual(await phone('next'), { status: 200 });

  const picked = await tool('iphone_send_message', { to: '07700 900003', message: 'Hi Bob' });
  assert.match(picked.text, /Queued for Bob Example \(\+447700900003\)/);
  const id = queuedId(picked.text);
  assert.match((await tool('iphone_cancel_message', { id })).text, /Cancelled/);
  assert.deepEqual(await phone('next'), { status: 200 });
});

test('drops a message the phone never collected', async () => {
  await post('/pc/send', { id: 'short', to: '199', text: 'late', minutes: 0.001 });
  await new Promise((r) => setTimeout(r, 120));
  assert.deepEqual(await phone('next'), { status: 200 });
  assert.equal((await post('/pc/outbox')).messages.find((m) => m.id === 'short').state, 'expired');
});

test('still reads saved messages when the relay is unreachable, and does not claim to have sent', async () => {
  await relay.dispose();
  relay = null;
  const read = await tool('iphone_read_messages', { chat: 'alice' });
  assert.match(read.text, /Can't reach the relay[\s\S]*Lunch on Friday/);
  const send = await tool('iphone_send_message', { to: 'alice', message: 'Offline' });
  assert.ok(send.isError);
  assert.match(send.text, /unclear whether/);
});
