// Phone guide, one step per screen, opened by scanning the QR code from `npm run phone`.
// The key is in the part of the address after "#", which browsers never send to the server. It is taken out of
// the address bar and kept for this tab only, because switching to Shortcuts and back can reload the page.
const HTML = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Connect your iPhone to Claude</title>
<style nonce="NONCE">
  :root { color-scheme: light dark; --line: #8886; --accent: #0a5fc7; --on-accent: #fff; }
  @media (prefers-color-scheme: dark) { :root { --accent: #7ab7ff; --on-accent: #06203f; } }
  * { box-sizing: border-box; }
  body { font: 20px/1.45 -apple-system, system-ui, sans-serif; margin: 0 auto; max-width: 32rem; min-height: 100dvh;
    padding: 20px 20px calc(20px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; }
  main { flex: 1; }
  h1 { font-size: 28px; line-height: 1.2; margin: 8px 0 12px; outline: none; }
  p { margin: 12px 0; }
  .small { font-size: 16px; opacity: .8; }
  button { width: 100%; min-height: 56px; margin: 8px 0; padding: 12px 16px; font: inherit; font-weight: 600; border-radius: 14px;
    border: 1px solid var(--accent); background: none; color: var(--accent); }
  button.main { background: var(--accent); color: var(--on-accent); }
  button.link { border: 0; min-height: 44px; font-size: 16px; font-weight: 400; text-decoration: underline; }
  nav { display: flex; gap: 12px; }
  svg { width: 1.5em; height: 1.5em; vertical-align: -.4em; }
  [hidden] { display: none; }
</style>
<main id="main"></main>
<nav id="nav" hidden><button id="back">Back</button><button id="next" class="main">Next</button></nav>
<script nonce="NONCE">
  const fromLink = decodeURIComponent(location.hash.slice(1));
  if (fromLink) { sessionStorage.setItem('key', fromLink); sessionStorage.removeItem('at'); }
  history.replaceState(null, '', location.pathname);
  const key = sessionStorage.getItem('key');
  const address = (end) => location.origin + '/p/' + encodeURIComponent(key) + '/' + end;

  const SWIRL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" role="img" aria-label="swirl">' +
    [0, 60, 120].map((a) => '<ellipse cx="12" cy="12" rx="10" ry="6" transform="rotate(' + a + ' 12 12)"/>').join('') + '</svg>';

  const PASTE = {
    read: () => 'Build this in the shortcut I have open. If it already has the message trigger, keep it.' +
      ' Trigger: when I receive a message and the message contains a single space. Run it automatically, without confirming.' +
      ' Then add only one action, Get Contents of URL. URL: ' + address('in') +
      ' Method: POST. Request Body: JSON, with two text fields. Field "sender" is the sender of the received message.' +
      ' Field "text" is the content of the received message. Do not add anything else.',
    send: () => 'Make a shortcut called Claude outbox. Trigger: when I open an app. I will choose the apps.' +
      ' Run it automatically, without confirming. Actions: 1. Get Contents of URL ' + address('next') + ' with method GET.' +
      ' 2. Get the dictionary value for key "to" from that result. 3. Get the dictionary value for key "text" from the same result.' +
      ' 4. If the "text" value has any value, use Send Message to send it to the phone number in the "to" value, with Show Compose Sheet turned off.' +
      ' Otherwise do nothing. Do not add anything else.',
    in: () => address('in'),
    next: () => address('next'),
  };

  const askAI = { h: 'Paste it', b: 'In Shortcuts, tap the swirl ' + SWIRL + ' at the top right. If a typing box is already showing, use that.<br><br>Paste, then send it. Give it up to a minute.', other: true };
  const FLOWS = {
    read: [
      { h: 'Open Shortcuts', b: 'Is <b>When I receive a message</b> already on your screen there? Leave it open.<br><br>If not, tap <b>+</b> to start a new one.<br><br>Then come back here.' },
      { h: 'Copy this', b: 'It tells your iPhone what to build.', copy: 'read', label: 'Copy' },
      askAI,
      { h: 'Check the two switches', b: '<b>Automation</b> should be <b>on</b>.<br><b>Confirm Before Run</b> should be <b>off</b>.<br><br>Then tap <b>&lt;</b> at the top left to save.' },
      { h: 'Try it', b: 'Ask someone to text you <b>two or more words</b>. Then tap this.', check: 'received' },
    ],
    send: [
      { h: 'Start a new shortcut', b: 'Open <b>Shortcuts</b> and tap <b>+</b>.<br><br>Then come back here.' },
      { h: 'Copy this', b: 'It tells your iPhone what to build.', copy: 'send', label: 'Copy' },
      askAI,
      { h: 'Pick your apps', b: 'In the top box, tap <b>App</b> and pick two or three apps you open a lot.<br><br><b>Automation</b> should be <b>on</b>. <b>Confirm Before Run</b> should be <b>off</b>.<br><br>Then tap <b>&lt;</b> to save.' },
      { h: 'Try it', b: 'Open one of those apps. If your iPhone asks, tap <b>Always Allow</b>. Then tap this.', check: 'checked' },
    ],
    readByHand: [
      { h: 'Find the action', b: 'In Shortcuts, with <b>When I receive a message</b> on screen, tap <b>Search</b> at the bottom.<br><br>Type <b>Get Contents</b>, then tap <b>Get Contents of URL</b>.' },
      { h: 'Copy the address', b: 'Then in Shortcuts, tap the word <b>URL</b> in the new box and paste.', copy: 'in', label: 'Copy' },
      { h: 'Change the method', b: 'Tap the small <b>arrow</b> in the same box.<br><br>Change <b>Method</b> from GET to <b>POST</b>.' },
      { h: 'Add who it is from', b: 'Under <b>Request Body</b>, tap <b>Add new field</b>, then <b>Text</b>.<br><br>On the left type <b>sender</b>.' },
      { h: 'Fill it in', b: 'Tap the right side, then tap <b>Shortcut Input</b> above the keyboard.<br><br>Tap <b>Shortcut Input</b> where it landed, and pick <b>Sender</b>.' },
      { h: 'Add the words', b: 'Tap <b>Add new field</b>, then <b>Text</b>, once more.<br><br>On the left type <b>text</b>. On the right tap <b>Shortcut Input</b>.' },
      { h: 'Try it', b: 'Tap <b>&lt;</b> to save. Ask someone to text you <b>two or more words</b>. Then tap this.', check: 'received' },
    ],
    sendByHand: [
      { h: 'Get the waiting text', b: 'In a new shortcut, add <b>Get Contents of URL</b>. Paste this over the word <b>URL</b>.', copy: 'next', label: 'Copy' },
      { h: 'Get the number', b: 'Add <b>Get Dictionary Value</b>.<br><br>Where it says <b>Key</b>, type <b>to</b>.' },
      { h: 'Get the words', b: 'Add <b>Get Dictionary Value</b> again. For <b>Key</b>, type <b>text</b>.<br><br>The last word in the box should be <b>Contents of URL</b>. If not, tap it, then <b>Select Variable</b>, then tap <b>Contents of URL</b>.' },
      { h: 'Only if there is one', b: 'Add <b>If</b>. Tap <b>Condition</b> and pick <b>has any value</b>.' },
      { h: 'Send it', b: 'Add <b>Send Message</b>. Drag it to just under <b>If</b>.' },
      { h: 'Fill in the message', b: 'Tap <b>Message</b>, then <b>Select Variable</b>, then the result of the <b>text</b> box.<br><br>Tap <b>Recipients</b>, then <b>Select Variable</b>, then the result of the <b>to</b> box.' },
      { h: 'Send without asking', b: 'Tap the small <b>arrow</b> in Send Message. Turn off <b>Show Compose Sheet</b>.' },
      { h: 'When to run it', b: 'Tap <b>Search</b>, find the <b>App</b> automation, and pick two or three apps you open a lot.<br><br>Turn <b>Automation</b> on and <b>Confirm Before Run</b> off. Tap <b>&lt;</b> to save.' },
      { h: 'Try it', b: 'Open one of those apps. If your iPhone asks, tap <b>Always Allow</b>. Then tap this.', check: 'checked' },
    ],
  };

  const main = document.getElementById('main');
  const nav = document.getElementById('nav');
  const make = (tag, html, cls) => { const e = document.createElement(tag); e.innerHTML = html; if (cls) e.className = cls; main.append(e); return e; };
  const button = (label, run, cls) => { const b = make('button', '', cls); b.textContent = label; b.onclick = () => run(b); return b; };
  const go = (flow, step) => { sessionStorage.setItem('at', JSON.stringify([flow, step])); show(true); };

  async function copy(b, what) {
    try {
      await navigator.clipboard.writeText(PASTE[what]());
      b.textContent = 'Copied';
    } catch {
      b.textContent = "Couldn't copy. Open this page in Safari";
    }
  }

  async function check(out, what) {
    out.textContent = 'Checking...';
    try {
      const res = await fetch(address('status'));
      if (!res.ok) throw new Error();
      const s = await res.json();
      if (what === 'received' && s.problem === 'text') out.textContent = 'Nearly. Your iPhone got through, but the words were missing. Tell Claude: "the text field is empty".';
      else if (what === 'received' && s.received && s.problem === 'sender') out.textContent = "It works, but it doesn't say who the text is from. Tell Claude: \\"the sender field is empty\\".";
      else if (s[what]) out.textContent = 'It works. Last heard from your iPhone at ' + new Date(s[what]).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + '.';
      else out.textContent = 'Nothing yet. Wait a few seconds and try again. Still nothing? Send Claude a screenshot of the shortcut, with the web address covered.';
    } catch {
      out.textContent = "Couldn't check. Make sure you're online, or scan the QR code again.";
    }
  }

  function show(moved) {
    main.textContent = '';
    nav.hidden = true;
    if (!key) {
      make('h1', 'Scan the QR code again');
      make('p', 'This page has lost its key. The QR code is on your computer.');
      return;
    }
    const [flow, n] = JSON.parse(sessionStorage.getItem('at') ?? '[null,0]');
    const steps = FLOWS[flow];
    if (!steps) {
      make('h1', 'Connect your iPhone to Claude');
      make('p', 'Start with reading. It takes a few minutes.');
      button('Let Claude read new texts', () => go('read', 0), 'main');
      button('Let Claude send texts', () => go('send', 0));
      return;
    }
    const s = steps[n];
    make('p', 'Step ' + (n + 1) + ' of ' + steps.length, 'small');
    const title = make('h1', s.h);
    title.tabIndex = -1;
    make('p', s.b);
    if (s.copy) button(s.label, (b) => copy(b, s.copy), 'main');
    if (s.check) {
      const b = button('Did it work?', () => check(out, s.check), 'main');
      const out = make('p', '');
      out.setAttribute('role', 'status');
    }
    if (s.other) button('No swirl, or it got it wrong? Do it by hand', () => go(flow + 'ByHand', 0), 'link');
    nav.hidden = false;
    document.getElementById('back').onclick = () => (n ? go(flow, n - 1) : go(null, 0));
    const next = document.getElementById('next');
    const last = n === steps.length - 1;
    next.textContent = last ? 'Finish' : 'Next';
    next.className = s.copy || s.check ? '' : 'main';
    next.onclick = () => (last ? go(null, 0) : go(flow, n + 1));
    if (moved) { scrollTo(0, 0); title.focus(); }
  }
  show(false);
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
