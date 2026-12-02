# iPhone messages for Claude

Ask Claude "any new texts?" or "text Sam I'm running late", and it works wherever your iPhone is.
You don't need a Mac or Bluetooth.

> **Early version:** tested with a pretend phone, not yet on a real iPhone. The steps on the phone may
> need small changes on your iOS version.

## How it works

Your iPhone passes each new text to a small private mailbox on your own Cloudflare account, and Claude
reads it from there. To send, Claude leaves a text in the mailbox and your iPhone sends it from your number.

## Set it up

You need a computer with [Node.js](https://nodejs.org) 22.13 or newer, and a free
[Cloudflare](https://dash.cloudflare.com/sign-up) account.

### Step 1: the computer

Download this project, open a terminal in its folder, and run these one at a time. Change `44` to your own
phone country code.

```sh
npm install
```

```sh
npm run setup -- --country 44
```

Your browser opens. Sign in to Cloudflare and click **Allow**. The terminal then shows a QR code.

### Step 2: the iPhone

Point the iPhone camera at the QR code and open the link in Safari. The page shows one step per screen,
with a picture of what to tap.

On iOS 27 with Apple Intelligence, you copy one description, paste it into Shortcuts, and your iPhone builds the
shortcut for you. The description includes your private address. On other iPhones, the page has steps to do it by hand.

Start with **Let Claude read new texts**. You can add **Let Claude send texts** later.

To see the QR code again, run `npm run phone`.

### Step 3: Claude

In the Claude desktop app, open **Settings > Developer > Edit Config**. Add this inside `mcpServers`, with the
real path to this folder, then restart Claude:

```json
"iphone": { "command": "node", "args": ["C:\\path\\to\\iphone-relay-mcp\\src\\server.js"] }
```

Then ask Claude: "Any new texts?"

## What it can't do

- **Old texts:** it starts from the day you set it up.
- **Texts you type on the phone:** it sees the ones you receive and the ones Claude sends.
- **One-word texts, lone emoji and photos:** the iPhone only passes on texts that contain a space.
- **Instant sending:** a text goes out when you next open one of the apps you chose. One goes each time.
- **Confirm it was sent:** Claude knows your iPhone picked a text up, not that it was delivered.
- **Know everyone's number:** the first time you text someone, Claude may ask you for it.

## Privacy and safety

- Texts wait in your Cloudflare mailbox until this computer collects them, or for 30 days at most. That includes
  many bank and sign-in codes, and Claude can read them.
- Collected texts and your keys are kept unencrypted in `.iphone-relay` in your home folder. Don't share it.
  No keys are in this repository; setup makes new ones for you.
- The addresses you paste into Shortcuts work like passwords. Don't share them, or screenshots of the QR code.
  Someone who had one could add fake texts or take a text waiting to be sent. They couldn't read the texts you've received.
- A text is handed to the phone once only, so it can't be sent twice. It is dropped after 2 hours unless you ask for longer.
- Keep Claude's permission prompt on for `iphone_send_message`, so you approve every text.

**To remove it:** delete the shortcut and automations on the iPhone, run `npx wrangler delete` in this folder, and
delete `.iphone-relay` from your home folder.

## For developers

| Tool | What it does |
| --- | --- |
| `iphone_status` | When the phone last passed on or checked for messages |
| `iphone_list_chats`, `iphone_read_messages`, `iphone_search_messages` | Read and search |
| `iphone_send_message`, `iphone_outbox`, `iphone_cancel_message` | Queue a text, check on it, cancel it |

`npm test` runs the real relay locally with a pretend phone. Nothing is uploaded.

## Licence

[MIT](LICENSE)
