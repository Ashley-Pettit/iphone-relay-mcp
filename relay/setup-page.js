// Opened on the iPhone by scanning the QR code from `npm run phone`. The key is in the part of the
// address after "#", which browsers never send to the server, and is removed from the address bar on load.
const HTML = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Claude messages: copy to Shortcuts</title>
<style nonce="NONCE">
  :root { color-scheme: light dark; }
  body { font: 17px/1.45 -apple-system, system-ui, sans-serif; margin: 0 auto; max-width: 34rem; padding: 24px 16px 48px; }
  h1 { font-size: 22px; margin: 0 0 8px; }
  button { display: block; width: 100%; min-height: 52px; margin: 12px 0; padding: 12px 16px; font: inherit; font-weight: 600;
    text-align: left; border: 1px solid #8888; border-radius: 12px; background: #8881; color: inherit; }
</style>
<h1>Copy these into Shortcuts</h1>
<p id="note">Tap one, then paste it where the steps say. Close this page when you're done.</p>
<div id="list"></div>
<p id="status" role="status"></p>
<script nonce="NONCE">
  const key = decodeURIComponent(location.hash.slice(1));
  history.replaceState(null, '', location.pathname);
  const items = [
    ['Copy key', 'Bearer ' + key],
    ['Copy address: new message', location.origin + '/phone/in'],
    ['Copy address: collect', location.origin + '/phone/claim'],
    ['Copy address: sent', location.origin + '/phone/sent'],
  ];
  if (!key) {
    document.getElementById('note').textContent = 'The key is missing. Scan the QR code on your computer again.';
  } else {
    for (const [label, value] of items) {
      const b = document.createElement('button');
      b.textContent = label;
      b.onclick = async () => {
        try {
          await navigator.clipboard.writeText(value);
          document.getElementById('status').textContent = label.replace('Copy', 'Copied');
        } catch {
          document.getElementById('status').textContent = "Couldn't copy. Open this page in Safari and try again.";
        }
      };
      document.getElementById('list').append(b);
    }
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
      'content-security-policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
    },
  });
}
