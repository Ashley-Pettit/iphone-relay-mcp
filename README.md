# iPhone messages connector for Claude (works from anywhere, no Mac)

Your iPhone passes each new message to a small private relay on your own Cloudflare account, and
Claude picks it up from there. To send, Claude leaves the message on the relay and your iPhone sends
it from your number the next time it checks in. The phone only needs internet, not to be near the PC.

```
iPhone Shortcuts  <-->  relay on your Cloudflare account  <-->  connector on this PC  <-->  Claude
```

## What it can't do

- **No old messages.** It starts from the day you set up the phone.
- **Not messages you type on the phone.** Only ones you receive, and ones Claude sends.
- **Some messages are missed.** The iPhone trigger needs something to look for, and the setup below uses
  a space, so one-word replies ("Ok"), lone emoji and photos don't come through.
- **Sending isn't instant.** It goes when the phone next checks in: when a text arrives, when you open
  an app you chose, or when you run the shortcut yourself.

## Set up the PC

Needs Node.js 22.13 or newer and a Cloudflare account.

1. `npm install`
2. `npm run setup -- --country 44` (use your own phone country code) signs you in to Cloudflare, puts the relay on your account, and shows a QR code.
   (`npm run phone` shows the code again.)
3. Add it to Claude, then restart Claude. In `claude_desktop_config.json`, under `mcpServers`:

   ```json
   "iphone": { "command": "node", "args": ["C:\\full\\path\\to\\iphone-relay-mcp\\src\\server.js"] }
   ```

## Set up the iPhone

Scan the QR code with the camera and open it in Safari. The page has **Copy** buttons for the key and
the three addresses used below. Wording varies a little between iOS versions.

### 1. The "Claude outbox" shortcut (sends what Claude has queued)

In **Shortcuts**, tap **+**, name it `Claude outbox`, and add these actions in order:

1. **Get Contents of URL**: paste *address: collect*. Open its options: Method **POST**; under Headers add
   `Authorization` with the *key* as its value.
2. **Get Dictionary Value**: get **Value** for `messages` in **Contents of URL**.
3. **Repeat with Each** item in **Dictionary Value**. Inside the repeat:
   1. **Get Dictionary Value**: `text` in **Repeat Item**. Rename the result `Wording`.
   2. **Get Dictionary Value**: `to` in **Repeat Item**. Rename the result `Recipient`.
   3. **Send Message**: send `Wording` to `Recipient`. Open its options and turn **off**
      *Show Compose Sheet* (older iOS: *Show When Run*).
   4. **Get Dictionary Value**: `id` in **Repeat Item**. Rename the result `Message ID`.
   5. **Get Contents of URL**: paste *address: sent*. Method **POST**; the same `Authorization` header; Request
      Body **JSON** with one Text field, `id` = `Message ID`.

Tap play once and allow it to connect.

### 2. The "new message" automation

Create an automation with the **Message** trigger. Choose **Message Contains** and type a single space.
Set it to run without asking: **Run Immediately** on iOS 26, or on iOS 27 turn **Confirm Before Run** off and
check that **Privacy > Allow Running When Locked** is on. Then add:

1. **Get Contents of URL**: paste *address: new message*. Method **POST**; the same `Authorization` header;
   Request Body **JSON** with three Text fields:
   - `sender` = **Shortcut Input**, then tap it and pick **Sender**
   - `number` = **Shortcut Input** > **Sender** > **Phone Number** (leave this field out if your iPhone doesn't offer it)
   - `text` = **Shortcut Input** > **Content**
2. **Run Shortcut**: `Claude outbox`.

### 3. The "check in" automation (makes sending quicker)

Create an automation with the **App** trigger, **Is Opened**, and pick apps you open often. Set it to run
without asking, as above, and add **Run Shortcut**: `Claude outbox`.

You can also say "Hey Siri, Claude outbox" to send straight away.

### 4. Try it

1. Have someone text you a few words, then ask Claude "any new texts?"
2. Ask Claude to text **your own number**, open one of the apps you picked, and allow sending if asked.
3. Do it again with the phone **locked**, and have someone text you to set it off. This shows whether your iPhone can send by itself.

## Tools

| Tool | What it does |
| --- | --- |
| `iphone_status` | When the phone last made contact, and how much is saved |
| `iphone_list_chats`, `iphone_read_messages`, `iphone_search_messages` | Read and search |
| `iphone_send_message` | Queue a text for the phone to send |
| `iphone_outbox` | Whether queued texts were sent |
| `iphone_cancel_message` | Cancel one the phone hasn't collected |

## Privacy and safety

- The relay can read messages while they wait there. Each is deleted once this PC has saved it, or after
  30 days. Bank and sign-in codes that contain a space pass through too, and Claude can read them.
- The relay address and keys are created during setup. None are in this repository.
- Saved messages and both keys are in `~/.iphone-relay`, unencrypted. Don't share or commit that folder.
- The phone's key can drop off messages and collect queued ones. It can't read the inbox or queue a message.
- A queued text is handed to the phone once only, and is dropped after 2 hours unless you ask for longer.
- Keep Claude's permission prompt on for `iphone_send_message`, so you approve every text.
- **To remove it:** delete the shortcut and automations, run `npx wrangler delete`, and delete `~/.iphone-relay`.

## Development

`npm test` runs the real relay locally with a pretend phone. Nothing is uploaded.
