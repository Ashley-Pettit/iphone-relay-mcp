# iPhone messages for Claude

Ask Claude "any new texts?" or "text Sam I'm running late", and it works wherever your iPhone is. You don't need a Mac or Bluetooth.

> **Tested on one iPhone with iOS 27:** reading and sending both worked. Other iOS versions may look a little different.

## Get started (ask Claude to do it)

You need the [Claude desktop app](https://claude.ai/download) on a Windows PC or Mac, and any paid Claude plan (the free plan doesn't include the **Code** tab). You also need your iPhone and a free [Cloudflare account](https://dash.cloudflare.com/sign-up), which is where your private mailbox lives.

1. Open the Claude desktop app on your computer and go to the **Code** tab.
2. Copy this, change `61` to your own country code (61 is Australia), then paste it in and send it:

   ```
   Set up iPhone messages for Claude from https://github.com/Ashley-Pettit/iphone-relay-mcp on this computer.
   Read the README and follow the "Notes for Claude" section.
   My phone country code is 61.
   ```

3. Claude asks before it runs anything. Approve it to carry on.
4. Your browser opens. Sign in to Cloudflare and click **Allow**.
5. Claude shows you a QR code. Point your iPhone camera at it and open the link in Safari.
6. The page shows one small job per screen, with a picture of what to tap. Do **Let Claude read new texts** first (9 short screens). Do **Let Claude send texts** as well if you want it (16 short screens).
7. Close Claude completely, open it again and ask: "Any new texts?"

**Stuck on a screen?** Send Claude a screenshot and ask what to tap. Cover the web address first, because it works like a password.

## What you can ask

- "Any new texts?"
- "What did the dentist text me about?"
- "Text Sam I'm running 10 minutes late."

Claude asks before it sends anything, as long as you leave its permission prompt switched on.

> **Before you start:** new texts can include bank and sign-in codes, and Claude will be able to read them. If you're not comfortable with that, don't set this up. See [Privacy and safety](#privacy-and-safety).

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

### Changed your mind?

Delete the shortcut and automations on your iPhone, then paste this into the **Code** tab:

```
Remove iPhone messages for Claude from this computer and from my Cloudflare account.
Follow "Remove it" in https://github.com/Ashley-Pettit/iphone-relay-mcp
```

---

# The nerdy bit

Everything below is for people who want to do it by hand or know how it works.

## How it works

Your iPhone passes each new text to a small private mailbox on your own Cloudflare account, and Claude
reads it from there. To send, Claude leaves a text in the mailbox and your iPhone sends it from your number.

## Notes for Claude

If someone asked you to set this up for them, do it in this order:

1. Check that Node.js 22.13 or newer is installed. If it isn't, help them install it first.
2. If `.iphone-relay` already exists in their home folder, they may have set this up before. Ask before running setup again. Running it again keeps the same keys.
3. Download this repository to a folder that will stay put, such as `iphone-relay-mcp` in their home folder. Don't use a temporary folder, because Claude runs the connector from there.
4. In that folder run `npm install`, then `npm run setup -- --country <code>` with the digits only. It opens a browser for them to sign in to Cloudflare. Leave the sign-in to them.
5. If it stops because the account has no workers.dev address yet, ask them to open **Workers** in the Cloudflare dashboard once, then run setup again.
6. Setup ends with a QR code. If it doesn't show clearly in the chat, open a terminal window for them running `npm run phone` in that folder. The code holds a key, so don't save or share a picture of it.
7. Add the connector to Claude Code: `claude mcp add iphone --scope user -- node <full path>/src/server.js`.
8. To have it in normal Claude chats too, add the block from [Set it up by hand](#set-it-up-by-hand), Step 2, to `claude_desktop_config.json`. Keep everything that's already in the file.
9. Ask them to do the phone steps, then close Claude completely and open it again. Check it with `iphone_status`.

Leave the permission prompt for `iphone_send_message` switched on. Never print, copy or share anything in `.iphone-relay`.

## Set it up by hand

You need a computer with [Node.js](https://nodejs.org) 22.13 or newer, and a free
[Cloudflare](https://dash.cloudflare.com/sign-up) account.

### Step 1: the computer

Download this project, open a terminal in its folder, and run these one at a time. Change `61` to your own
phone country code.

```sh
npm install
```

```sh
npm run setup -- --country 61
```

Your browser opens. Sign in to Cloudflare and click **Allow**. The terminal then shows a QR code.

### Step 2: Claude

In the Claude desktop app, open **Settings > Developer > Edit Config**. Add this inside `mcpServers`, with the
real path to this folder, then restart Claude:

```json
"iphone": { "command": "node", "args": ["C:\\path\\to\\iphone-relay-mcp\\src\\server.js"] }
```

### Step 3: the iPhone

Point the iPhone camera at the QR code and open the link in Safari. The page shows one small job per screen, with
a picture of what to tap.

1. Do **Let Claude read new texts** first. It has 9 short screens.
2. Ask Claude: "Any new texts?"
3. Do **Let Claude send texts** if you want it. It has 16 short screens, and ends with a test text to yourself.

To see the QR code again, run `npm run phone`. If you get stuck, send Claude a screenshot with the web address covered.

## Remove it

Delete the shortcut and automations on the iPhone, run `npx wrangler delete` in this folder, and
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
