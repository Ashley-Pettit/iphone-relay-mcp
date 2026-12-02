// Phone guide, one step per screen with a picture of what to tap, opened by scanning the QR code from `npm run phone`.
// The key is in the part of the address after "#", which browsers never send to the server. It is taken out of
// the address bar and kept for this tab only, because switching to Shortcuts and back can reload the page.
const HTML = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Connect your iPhone to Claude</title>
<style nonce="NONCE">
  :root { color-scheme: light dark; --accent: #0a5fc7; --on-accent: #fff; --hit: #ff9f0a; }
  @media (prefers-color-scheme: dark) { :root { --accent: #7ab7ff; --on-accent: #06203f; } }
  * { box-sizing: border-box; }
  body { font: 20px/1.4 -apple-system, system-ui, sans-serif; margin: 0 auto; max-width: 32rem; min-height: 100dvh;
    padding: 16px 20px calc(16px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; }
  main { flex: 1; }
  h1 { font-size: 27px; line-height: 1.2; margin: 4px 0 10px; outline: none; }
  p { margin: 10px 0; }
  .small { font-size: 16px; opacity: .8; margin: 0; }
  button { width: 100%; min-height: 54px; margin: 6px 0; padding: 10px 16px; font: inherit; font-weight: 600; border-radius: 14px;
    border: 1px solid var(--accent); background: none; color: var(--accent); }
  button.main { background: var(--accent); color: var(--on-accent); }
  button.link { border: 0; min-height: 44px; font-size: 16px; font-weight: 400; text-decoration: underline; }
  button.row { text-align: left; font-weight: 400; font-size: 18px; min-height: 48px; margin: 4px 0; }
  nav { display: flex; gap: 12px; }
  [hidden] { display: none; }

  /* Pictures of the Shortcuts app. Always dark, so they read as pictures and not as part of this page. */
  .pic { background: #000; color: #fff; border: 1px solid #555; border-radius: 18px; padding: 12px; margin: 12px 0; font-size: 17px; line-height: 1.75; }
  .card { background: #2c2c2e; border-radius: 16px; padding: 8px 12px; }
  .card + .card { margin-top: 10px; }
  .in { margin-left: 18px; }
  .line { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #48484a; margin: 6px -12px 0; padding: 6px 12px 0; }
  .ic { display: inline-block; width: 22px; height: 22px; border-radius: 6px; vertical-align: -5px; margin-right: 8px; }
  .green { background: #34c759; } .orange { background: #ff9500; } .grey { background: #8e8e93; }
  .tok { background: #1f3246; color: #6db3ff; border-radius: 7px; padding: 2px 8px; white-space: nowrap; }
  .sw { width: 46px; height: 27px; border-radius: 14px; background: #636366; padding: 2px; }
  .sw::after { content: ''; display: block; width: 23px; height: 23px; border-radius: 50%; background: #fff; }
  .sw.on { background: #34c759; } .sw.on::after { margin-left: 19px; }
  .bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
  .bar:last-child { margin-bottom: 0; }
  .round { display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 50%; background: #1c1c1e; border: 1px solid #48484a; font-size: 22px; line-height: 1; }
  .round svg { width: 26px; height: 26px; }
  .arrow { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; border: 2px solid #6db3ff; border-radius: 50%; color: #6db3ff; font-size: 16px; line-height: 1; margin-left: 6px; vertical-align: -5px; }
  .find { background: #2c2c2e; border-radius: 22px; padding: 6px 16px; margin-top: 10px; color: #d1d1d6; }
  .hit { outline: 3px solid var(--hit); outline-offset: 2px; }
  .tok.hit { margin: 0 6px; }
  .card.hit { outline-offset: 0; }
</style>
<main id="main"></main>
<nav id="nav" hidden><button id="back">Back</button><button id="next" class="main">Next</button></nav>
<script nonce="NONCE">
  const fromLink = decodeURIComponent(location.hash.slice(1));
  if (fromLink) sessionStorage.setItem('key', fromLink);
  history.replaceState(null, '', location.pathname);
  const key = sessionStorage.getItem('key');
  const address = (end) => location.origin + '/p/' + encodeURIComponent(key) + '/' + end;

  // ---- pictures ---------------------------------------------------------------

  const hit = (on) => (on ? ' hit' : '');
  const tok = (words, on) => '<span class="tok' + hit(on) + '">' + words + '</span>';
  const arrow = (on) => '<span class="arrow' + hit(on) + '">&rsaquo;</span>';
  const card = (colour, words, inside) => '<div class="card' + (inside ? ' in' : '') + '"><span class="ic ' + colour + '"></span>' + words + '</div>';
  const line = (left, right) => '<div class="line"><span>' + left + '</span>' + right + '</div>';
  const sw = (on) => '<span class="sw' + (on ? ' on' : '') + '"></span>';
  const find = (words, on) => '<div class="find' + hit(on) + '">' + words + '</div>';
  const swirl = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">' +
    [0, 60, 120].map((a) => '<ellipse cx="12" cy="12" rx="10" ry="6" transform="rotate(' + a + ' 12 12)"/>').join('') + '</svg>';
  const bar = (which) => '<div class="bar"><span class="round' + hit(which === 'save') + '">&lsaquo;</span><span>New Shortcut</span><span class="round' + hit(which === 'swirl') + '">' + swirl + '</span></div>';
  const trigger = (words, row) => '<div class="card"><span class="ic green"></span>' + words + (row ?? '') + line('Automation', sw(true)) + line('Confirm Before Run', sw(false)) + '</div>';
  const message = (on) => trigger('When I receive a message where', line(tok('Message') + ' contains ' + tok('&nbsp;&nbsp;', on), ''));
  const getUrl = (words, on, more) => card('green', 'Get contents of ' + tok(words, on) + (more ?? ''));
  const value = (name, on, from) => card('orange', 'Get ' + tok('Value') + ' for ' + tok(name, on) + ' in ' + tok('Contents of URL', from));
  const ifBox = (on) => card('grey', 'If ' + tok('Dictionary Value') + ' ' + tok('has any value', on));
  const sendBox = () => card('green', 'Send ' + tok('text') + ' to ' + tok('to') + arrow(), true);

  // ---- what each step says ------------------------------------------------------

  const PASTE = {
    read: () => 'Build this in the shortcut I have open. If it already has the message trigger, keep it.' +
      ' Trigger: when I receive a message and the message contains a single space. Run it automatically, without confirming.' +
      ' Then add only one action, Get Contents of URL. URL: ' + address('in') +
      ' Method: POST. Request Body: JSON, with two text fields. Field "sender" is the sender of the received message.' +
      ' Field "text" is the content of the received message. Do not add anything else.',
    send: () => 'Build this in the shortcut I have open, replacing any actions already in it. Name it Claude outbox.' +
      ' Trigger: when I open an app. I will choose the apps. Run it automatically, without confirming.' +
      ' Actions: 1. Get Contents of URL ' + address('next') + ' with method GET.' +
      ' 2. Get the dictionary value for key "to" in Contents of URL. 3. Get the dictionary value for key "text" in Contents of URL.' +
      ' 4. If the "text" value has any value, use Send Message to send it to the phone number in the "to" value, with Show Compose Sheet turned off.' +
      ' Otherwise do nothing. Do not add anything else.',
    in: () => address('in'),
    next: () => address('next'),
  };

  const copyStep = (what) => ({ h: 'Copy this', b: 'It tells your iPhone what to build.', copy: what });
  const pasteStep = { h: 'Tap the swirl and paste', b: 'Go to Shortcuts. Tap the swirl, paste, and send it. Wait up to a minute.', pic: bar('swirl'), other: true };
  const FLOWS = {
    read: [
      { h: 'Open Shortcuts', b: 'Tap <b>+</b> to start a new shortcut. Then come back here.' },
      copyStep('read'),
      pasteStep,
      { h: 'Make the top match this', b: 'There is one <b>space</b> in the small box. Then tap <b>&lsaquo;</b> to save.', pic: bar('save') + message(true) },
      { h: 'Try it', b: 'Ask someone to text you <b>two or more words</b>.', check: 'received' },
    ],
    send: [
      { h: 'Open Shortcuts', b: 'Tap <b>+</b> to start a new shortcut. If you already started one for sending, open that. Then come back here.' },
      copyStep('send'),
      pasteStep,
      { h: 'Pick your apps', b: 'Tap <b>App</b> and pick two or three you open a lot. Set the switches like this.', pic: trigger('When I open ' + tok('App', true)) },
      { h: 'Make the rest match this', b: 'Then tap <b>&lsaquo;</b> to save.', pic: getUrl('https://...') + value('to') + value('text') + ifBox() + sendBox() },
      { h: 'Try it', b: 'Open one of the apps you picked. If your iPhone asks, tap <b>Always Allow</b>.', check: 'checked' },
    ],
    readByHand: [
      { h: 'Start with Message', b: 'In Shortcuts, tap <b>Automation</b>, then <b>+</b>, then <b>Message</b>. If you can\\'t see Automation, tap <b>Library</b> first.' },
      { h: 'Type one space', b: 'Tap <b>Sender</b> and change it to <b>Message</b>. Tap the small box and press the <b>space bar once</b>. Set the switches like this.', pic: message(true) },
      { h: 'Find the action', b: 'Tap <b>Search</b> at the bottom. Type <b>Get Contents</b> and tap <b>Get Contents of URL</b>.', pic: find('Search', true) },
      { h: 'Paste the address', b: 'Copy it here. In Shortcuts, tap <b>URL</b> and paste.', pic: getUrl('URL', true), copy: 'in' },
      { h: 'Change it to POST', b: 'Tap the small arrow. Change <b>Method</b> to <b>POST</b>.', pic: '<div class="card"><span class="ic green"></span>Get contents of ' + tok('https://...') + arrow(true) + line('Method', tok('POST', true)) + line('Request Body', tok('JSON')) + '</div>' },
      { h: 'Add the sender', b: 'Tap <b>Add new field</b>, then <b>Text</b>. Type <b>sender</b> on the left. On the right, tap <b>Shortcut Input</b> above the keyboard. Tap it again and pick <b>Sender</b>.', pic: '<div class="card">Request Body' + line('sender', tok('Sender', true)) + '</div>' },
      { h: 'Add the words', b: 'Add another <b>Text</b> field. Type <b>text</b> on the left. On the right, tap <b>Shortcut Input</b>. Then tap <b>&lsaquo;</b> to save.', pic: '<div class="card">Request Body' + line('sender', tok('Sender')) + line('text', tok('Shortcut Input', true)) + '</div>' },
      { h: 'Try it', b: 'Ask someone to text you <b>two or more words</b>.', check: 'received' },
    ],
    sendByHand: [
      { h: 'Start with App', b: 'In Shortcuts, tap <b>Automation</b>, then <b>+</b>, then <b>App</b>. Pick two or three you open a lot. Set the switches like this.', pic: trigger('When I open ' + tok('App', true)) },
      { h: 'Find the first action', b: 'Tap <b>Search</b> at the bottom. Type <b>Get Contents</b> and tap <b>Get Contents of URL</b>.', pic: find('Search', true) },
      { h: 'Paste the address', b: 'Copy it here. In Shortcuts, tap <b>URL</b> and paste.', pic: getUrl('URL', true), copy: 'next' },
      { h: 'Get the number', b: 'Search for <b>Get Dictionary Value</b> and tap it. Tap <b>Key</b>, type <b>to</b>, then tap the blue tick.', pic: value('to', true) },
      { h: 'Get the words', b: 'Add <b>Get Dictionary Value</b> again. This time type <b>text</b>. If the end doesn\\'t say <b>Contents of URL</b>, tap it, then <b>Select Variable</b>, then the first green box.', pic: value('to') + value('text', true, true) },
      { h: 'Add If', b: 'Search for <b>If</b> and tap it. Set it to <b>has any value</b>.', pic: value('text') + ifBox(true) },
      { h: 'Add Send Message', b: 'Search for <b>Send Message</b> and tap it. Hold and drag it so it sits just under <b>If</b>.', pic: ifBox() + card('green', 'Send ' + tok('Message') + ' to ' + tok('Recipients'), true).replace('card in', 'card in hit') + card('grey', 'Otherwise') + card('grey', 'End If') },
      { h: 'Put the words in', b: 'Tap <b>Message</b>, then <b>Select Variable</b>. Then tap the result under the <b>text</b> box.', pic: value('text', true) + card('green', 'Send ' + tok('Message', true) + ' to ' + tok('Recipients'), true) },
      { h: 'Put the number in', b: 'Tap <b>Recipients</b>, then <b>Select Variable</b>. Then tap the result under the <b>to</b> box.', pic: value('to', true) + card('green', 'Send ' + tok('Dictionary Value') + ' to ' + tok('Recipients', true), true) },
      { h: 'Send without asking', b: 'Tap the small arrow in Send Message. Turn this off. Then tap <b>&lsaquo;</b> to save.', pic: '<div class="card"><span class="ic green"></span>Send ' + tok('Dictionary Value') + ' to ' + tok('Dictionary Value') + arrow(true) + line('Show Compose Sheet', sw(false)) + '</div>' },
      { h: 'Try it', b: 'Open one of the apps you picked. If your iPhone asks, tap <b>Always Allow</b>.', check: 'checked' },
    ],
  };

  // ---- showing it ---------------------------------------------------------------

  const main = document.getElementById('main');
  const nav = document.getElementById('nav');
  const make = (tag, html, cls) => { const e = document.createElement(tag); e.innerHTML = html; if (cls) e.className = cls; main.append(e); return e; };
  const button = (label, run, cls) => { const b = make('button', '', cls); b.textContent = label; b.onclick = () => run(b); return b; };
  const go = (flow, step) => { sessionStorage.setItem('at', JSON.stringify([flow, step])); show(true); };
  const heading = (words) => { const h = make('h1', words); h.tabIndex = -1; return h; };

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
      const time = s[what] && new Date(s[what]).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      if (what === 'received' && s.problem === 'text') out.textContent = 'Nearly. Your iPhone got through, but the words were missing. Go back and check the text field.';
      else if (what === 'received' && time && s.problem === 'sender') out.textContent = "It works, but it doesn't say who the text is from. Go back and check the sender field.";
      else if (what === 'received' && time) out.textContent = 'It works. Your iPhone passed on a text at ' + time + '.';
      else if (time) out.textContent = 'Halfway there. Your iPhone last checked for texts to send at ' + time + '. To be sure it can send, ask Claude to text your own number, then open one of your apps.';
      else out.textContent = 'Nothing yet. Wait a few seconds and tap again. Still nothing? Send Claude a screenshot of the shortcut, with the web address covered.';
    } catch {
      out.textContent = "Couldn't check. Make sure you're online, or scan the QR code again.";
    }
  }

  function show(moved) {
    main.textContent = '';
    nav.hidden = true;
    if (!key) {
      heading('Scan the QR code again');
      make('p', 'This page has lost its key. The QR code is on your computer.');
      return;
    }
    const [flow, saved] = JSON.parse(sessionStorage.getItem('at') ?? '[null,0]');
    const steps = FLOWS[flow];
    if (!steps) {
      heading('Connect your iPhone to Claude');
      make('p', 'Do reading first. Each screen is one small step, with the spot to tap outlined in orange.');
      button('1. Let Claude read new texts', () => go('read', 0), 'main');
      button('2. Let Claude send texts', () => go('send', 0));
      return;
    }
    const n = saved === 'list' ? 'list' : Math.min(saved, steps.length - 1);
    if (n === 'list') {
      heading('Which step are you up to?');
      steps.forEach((s, i) => button((i + 1) + '. ' + s.h, () => go(flow, i), 'row'));
      return;
    }
    const s = steps[n];
    make('p', 'Step ' + (n + 1) + ' of ' + steps.length, 'small');
    const title = heading(s.h);
    make('p', s.b);
    if (s.pic) make('div', s.pic, 'pic').setAttribute('aria-hidden', 'true');
    if (s.copy) button('Copy', (b) => copy(b, s.copy), 'main');
    if (s.check) {
      button('Did it work?', () => check(out, s.check), 'main');
      const out = make('p', '');
      out.setAttribute('role', 'status');
    }
    if (s.other) button('No swirl, or it went wrong? Do it by hand', () => go(flow + 'ByHand', 0), 'link');
    button('See all steps', () => go(flow, 'list'), 'link');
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
