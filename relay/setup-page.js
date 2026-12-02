// Step-by-step guide, opened on the iPhone by scanning the QR code from `npm run phone`.
// The key is in the part of the address after "#", which browsers never send to the server. It is taken out of
// the address bar and kept for this tab only, because switching to Shortcuts and back can reload the page.
const HTML = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Connect your iPhone to Claude</title>
<style nonce="NONCE">
  :root { color-scheme: light dark; --line: #8885; --soft: #8881; --accent: #0a66d8; }
  @media (prefers-color-scheme: dark) { :root { --accent: #7ab7ff; } }
  * { box-sizing: border-box; }
  body { font: 17px/1.5 -apple-system, system-ui, sans-serif; margin: 0 auto; max-width: 36rem; padding: 24px 16px 64px; }
  h1 { font-size: 26px; line-height: 1.2; margin: 0 0 8px; }
  h2 { font-size: 21px; line-height: 1.25; margin: 40px 0 4px; }
  p { margin: 8px 0; }
  ol { list-style: none; margin: 16px 0; padding: 0; counter-reset: step; }
  li { counter-increment: step; position: relative; padding: 12px 0 12px 44px; border-top: 1px solid var(--line); }
  li::before { content: counter(step); position: absolute; left: 0; top: 11px; width: 28px; height: 28px; border-radius: 50%;
    background: var(--soft); border: 1px solid var(--line); font-weight: 600; font-size: 15px; line-height: 26px; text-align: center; }
  code { font: 600 16px/1.4 ui-monospace, monospace; background: var(--soft); border-radius: 6px; padding: 2px 7px; }
  button { display: block; width: 100%; min-height: 48px; margin: 10px 0 4px; padding: 10px 16px; font: inherit; font-weight: 600;
    border: 1px solid var(--accent); border-radius: 12px; background: none; color: var(--accent); }
  .hint { opacity: .75; font-size: 15px; }
  [hidden] { display: none; }
</style>

<h1>Connect your iPhone to Claude</h1>
<p id="missing" hidden>This page needs its key. Scan the QR code on your computer again.</p>

<main id="guide" hidden>
<p>Do Part 1 first. Part 2 can wait for another day. Go back and forth between this page and the <b>Shortcuts</b> app, one step at a time.</p>

<h2>Part 1: let Claude read new texts</h2>
<p class="hint">About 5 minutes</p>
<ol>
  <li>Open the <b>Shortcuts</b> app. Tap <b>Automation</b>, then <b>+</b>.<br><span class="hint">Can't see Automation? Tap Library first.</span></li>
  <li>Tap <b>Message</b>.</li>
  <li>Tap <b>Message Contains</b>. Press the <b>space bar once</b>, then tap <b>Done</b>.<br><span class="hint">If it only shows Sender, tap Sender and change it to Message.</span></li>
  <li>Let it run by itself. Choose <b>Run Immediately</b>, or turn off <b>Confirm Before Run</b>. You'll see one or the other. Tap <b>Next</b> if it's there.</li>
  <li>Tap <b>New Blank Automation</b> if it's offered. Search for <b>Get Contents of URL</b> and tap it.</li>
  <li>Tap this button, go back to Shortcuts, tap the word <b>URL</b> and paste.
    <button data-copy="in">Copy the reading address</button></li>
  <li>Tap the small <b>arrow</b> in that box to open more options. Set <b>Method</b> to <b>POST</b> and <b>Request Body</b> to <b>JSON</b>.</li>
  <li>Tap <b>Add new field</b>, then <b>Text</b>. On the left type <code>sender</code>. Tap the right side and choose <b>Shortcut Input</b> above the keyboard. Now tap the words <b>Shortcut Input</b> and choose <b>Sender</b>.</li>
  <li>Add one more <b>Text</b> field. On the left type <code>text</code>. On the right choose <b>Shortcut Input</b> again, tap it, and this time choose <b>Content</b>.</li>
  <li>Tap <b>Done</b>.</li>
  <li>Ask someone to text you <b>two or more words</b>. Then check here.
    <button data-check="received">Did it work?</button><p role="status"></p></li>
</ol>

<h2>Part 2: let Claude send texts</h2>
<p class="hint">About 5 minutes. A text goes out when you open an app you choose in step 9.</p>
<ol>
  <li>In Shortcuts, tap <b>Shortcuts</b> or <b>Library</b>, then <b>+</b>. Tap the name at the top and rename it <b>Claude outbox</b>.</li>
  <li>Search for <b>Get Contents of URL</b> and tap it. Tap this button, then paste over the word <b>URL</b>. Leave its other options alone.
    <button data-copy="next">Copy the sending address</button></li>
  <li>Add <b>Get Dictionary Value</b>. Where it says <b>Key</b>, type <code>to</code>.</li>
  <li>Add <b>Get Dictionary Value</b> again. For <b>Key</b>, type <code>text</code>. If its last word isn't <b>Contents of URL</b>, tap that word, choose <b>Select Variable</b>, and tap <b>Contents of URL</b>.</li>
  <li>Add <b>If</b>. Tap <b>Condition</b> and choose <b>has any value</b>.</li>
  <li>Add <b>Send Message</b> and drag it to just under <b>If</b>, above <b>Otherwise</b>.</li>
  <li>In Send Message, tap <b>Message</b>, choose <b>Select Variable</b>, and tap the result of the <code>text</code> box. Then tap <b>Recipients</b>, choose <b>Select Variable</b>, and tap the result of the <code>to</code> box.</li>
  <li>Tap the small <b>arrow</b> in Send Message. Turn off <b>Show Compose Sheet</b> or <b>Show When Run</b>. Tap <b>Done</b>.</li>
  <li>Tap <b>Automation</b>, then <b>+</b>, then <b>App</b>. Pick two or three apps you open a lot, and choose <b>Is Opened</b>.</li>
  <li>Let it run by itself, the same way as Part 1 step 4. Then pick <b>Claude outbox</b>. If you get a blank page instead, add <b>Run Shortcut</b> and pick it there.</li>
  <li>Open one of those apps, then check here. If the iPhone asks for permission, tap <b>Always Allow</b>.
    <button data-check="checked">Did it work?</button><p role="status"></p></li>
</ol>
<p>Finished? Close this page. To try sending, ask Claude to text your own number, then open one of your apps.</p>
</main>

<script nonce="NONCE">
  const fromLink = decodeURIComponent(location.hash.slice(1));
  if (fromLink) sessionStorage.setItem('key', fromLink);
  history.replaceState(null, '', location.pathname);
  const key = sessionStorage.getItem('key');
  document.getElementById(key ? 'guide' : 'missing').hidden = false;
  const address = (end) => location.origin + '/p/' + encodeURIComponent(key) + '/' + end;

  for (const b of document.querySelectorAll('[data-copy]')) {
    const label = b.textContent;
    b.onclick = async () => {
      try {
        await navigator.clipboard.writeText(address(b.dataset.copy));
        b.textContent = 'Copied. Now paste it in Shortcuts';
      } catch {
        b.textContent = "Couldn't copy. Open this page in Safari";
      }
      setTimeout(() => { b.textContent = label; }, 4000);
    };
  }

  const NOT_YET = {
    received: 'Nothing yet. Check the text had a space in it, and that steps 3 to 9 match what you see in Shortcuts.',
    checked: 'Nothing yet. Open Claude outbox in Shortcuts and tap play. If that works, look at steps 9 and 10 again.',
  };
  for (const b of document.querySelectorAll('[data-check]')) {
    b.onclick = async () => {
      const out = b.nextElementSibling;
      out.textContent = 'Checking...';
      try {
        const res = await fetch(address('status'));
        if (!res.ok) throw new Error();
        const at = (await res.json())[b.dataset.check];
        out.textContent = at ? 'Yes, it works. Last heard from your iPhone: ' + new Date(at).toLocaleString() + '.' : NOT_YET[b.dataset.check];
      } catch {
        out.textContent = "Couldn't check. Make sure you're online, or scan the QR code again.";
      }
    };
  }
</script>
</html>`;

export function setupPage() {
  const nonce = crypto.randomUUID();
  return new Response(HTML.replaceAll('NONCE', nonce), {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'referrer-policy': 'no-referrer',
      'content-security-policy': `default-src 'none'; connect-src 'self'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
    },
  });
}
