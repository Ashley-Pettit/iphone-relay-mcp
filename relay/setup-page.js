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
  ol { margin: 10px 0; padding-left: 1.5em; }
  li { margin: 8px 0; padding-left: 4px; }
  li::marker { font-weight: 700; }
  .small { font-size: 16px; opacity: .8; margin: 0; }
  .tip { margin-top: 14px; }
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
  .ic svg { display: block; }
  .tok .ic { width: 18px; height: 18px; border-radius: 5px; vertical-align: -3px; margin-right: 5px; }
  .pick { text-align: center; margin: 10px 0; }
  .green { background: #34c759; } .orange { background: #ff9500; } .grey { background: #8e8e93; }
  .tok { background: #1f3246; color: #6db3ff; border-radius: 7px; padding: 2px 8px; white-space: nowrap; }
  .sw { width: 46px; height: 27px; border-radius: 14px; background: #636366; padding: 2px; }
  .sw::after { content: ''; display: block; width: 23px; height: 23px; border-radius: 50%; background: #fff; }
  .sw.on { background: #34c759; } .sw.on::after { margin-left: 19px; }
  .bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
  .bar:last-child { margin-bottom: 0; }
  .round { display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 50%; background: #1c1c1e; border: 1px solid #48484a; font-size: 22px; line-height: 1; }
  .arrow { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; border: 2px solid #6db3ff; border-radius: 50%; color: #6db3ff; font-size: 16px; line-height: 1; margin-left: 6px; vertical-align: -5px; }
  .arrow.open { transform: rotate(90deg); }
  .find { background: #2c2c2e; border-radius: 22px; padding: 6px 16px; margin-top: 10px; color: #d1d1d6; }
  .hit { outline: 3px solid var(--hit); outline-offset: 2px; }
  .tok.hit { margin: 0 6px; }
  .card.hit { outline-offset: 0; }
  .sw.hit { margin-right: 4px; }
</style>
<main id="main"></main>
<nav id="nav" hidden><button id="back">Back</button><button id="next" class="main">Next</button></nav>
<script nonce="NONCE">
  const fromLink = decodeURIComponent(location.hash.slice(1));
  if (fromLink) sessionStorage.setItem('key', fromLink);
  history.replaceState(null, '', location.pathname);
  const key = sessionStorage.getItem('key');
  const address = (end) => location.origin + '/p/' + encodeURIComponent(key) + '/' + end;

  // ---- pictures, drawn to match the Shortcuts app in iOS 27 ----------------------

  const ICONS = {
    get: ['green', 'M12 5v9m-4-4 4 4 4-4M6 13v5h12v-5'],
    dict: ['orange', 'M7 5h10v14H7zM7 15h10'],
    branch: ['grey', 'M12 19v-6L7 7m5 6 5-6'],
    message: ['green', 'M12 6c-4 0-7 2-7 5 0 2 1 3 2 4l-1 3 4-2h2c4 0 7-2 7-5s-3-5-7-5z'],
    app: ['grey', 'M7 7h10v10H7z'],
  };
  const ic = (kind) => '<span class="ic ' + ICONS[kind][0] + '"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"><path d="' + ICONS[kind][1] + '"/></svg></span>';
  const hit = (on) => (on ? ' hit' : '');
  const tok = (words, on, kind) => '<span class="tok' + hit(on) + '">' + (kind ? ic(kind) : '') + words + '</span>';
  const arrow = (on, open) => '<span class="arrow' + (open ? ' open' : '') + hit(on) + '">&rsaquo;</span>';
  const card = (kind, words, cls) => '<div class="card ' + (cls ?? '') + '">' + ic(kind) + words + '</div>';
  const line = (left, right) => '<div class="line"><span>' + left + '</span>' + right + '</div>';
  const sw = (on, mark) => '<span class="sw' + (on ? ' on' : '') + hit(mark) + '"></span>';
  const search = (words) => '<div class="find hit">' + words + '</div>';
  const save = '<div class="bar"><span class="round hit">&lsaquo;</span></div>';
  // While you are choosing a variable, Shortcuts shows each box's result as a label underneath it.
  const pick = (kind, words, on) => '<div class="pick">' + tok(words, on, kind) + '</div>';

  const messageTrigger = (on) => card('message', 'When I receive a message where' + line(tok('Message') + ' contains ' + tok('&nbsp;&nbsp;', on), '') + line('Automation', sw(true)) + line('Confirm Before Run', sw(false)));
  const getUrl = (words, on, more) => card('get', 'Get contents of ' + tok(words, on) + (more ?? ''));
  const value = (name, o) => card('dict', 'Get ' + tok('Value') + ' for ' + tok(name, o?.name) + ' in ' + tok('Contents of URL', o?.from, o?.wrong ? 'dict' : 'get'));
  const ifBox = (on) => card('branch', 'If ' + tok('Dictionary Value', false, 'dict') + ' ' + tok('has any value', on));
  const otherwise = card('branch', 'Otherwise') + card('branch', 'End If');
  const WORDS = tok('Dictionary Value', false, 'dict');
  const NUMBER = tok('Contents of URL', false, 'dict');
  const send = (words, number, more, cls) => card('message', 'Send ' + words + ' to ' + number + (more ?? ''), 'in ' + (cls ?? ''));

  // ---- what each step says: one short job per screen ------------------------------

  const findAction = (name) => ['Tap <b>Search</b> at the bottom.', 'Type <b>' + name + '</b>.', 'Tap it in the list.'];
  const paste = (end) => ({ h: 'Paste your address', b: ['Tap <b>Copy</b> below.', 'In Shortcuts, tap <b>URL</b> and paste.'], pic: getUrl('URL', true), copy: end });
  const FLOWS = {
    read: [
      { h: 'Start with Message', b: ['Open <b>Shortcuts</b>.', 'Tap <b>Automation</b>, then <b>+</b>.', 'Tap <b>Message</b>.'], note: "Can't see Automation? Tap <b>Library</b> first." },
      { h: 'Type one space', b: ['Tap <b>Sender</b> and change it to <b>Message</b>.', 'Tap the small empty box.', 'Press the <b>space bar once</b>.'], pic: messageTrigger(true), note: 'Set the two switches like this too.' },
      { h: 'Add the first box', b: findAction('Get Contents of URL'), pic: search('Search') },
      paste('in'),
      { h: 'Change GET to POST', b: ['Tap the small arrow.', 'Tap <b>GET</b> and pick <b>POST</b>.'], pic: getUrl('https://...', false, arrow(true, true) + line('Method', tok('POST', true)) + line('Request Body', tok('JSON'))) },
      { h: 'Add who it is from', b: ['Tap <b>Add new field</b>, then <b>Text</b>.', 'On the left, type <b>sender</b>.', 'Tap the right side. Above the keyboard, tap <b>Shortcut Input</b>.', 'Tap <b>Shortcut Input</b> again and pick <b>Sender</b>.'], pic: card('get', 'Request Body' + line('sender', tok('Sender', true))) },
      { h: 'Add what it says', b: ['Tap <b>Add new field</b>, then <b>Text</b>.', 'On the left, type <b>text</b>.', 'Tap the right side. Above the keyboard, tap <b>Shortcut Input</b>.'], pic: card('get', 'Request Body' + line('sender', tok('Sender')) + line('text', tok('Shortcut Input', true))) },
      { h: 'Save it', b: ['Tap <b>&lsaquo;</b> at the top left.'], pic: save },
      { h: 'Try it', b: ['Ask someone to text you <b>two or more words</b>.', 'Tap <b>Did it work?</b>'], check: 'received' },
    ],
    send: [
      { h: 'Start with App', b: ['Open <b>Shortcuts</b>.', 'Tap <b>Automation</b>, then <b>+</b>.', 'Tap <b>App</b>.', 'Pick two apps you open a lot, such as <b>Messages</b>.'], note: "Can't see Automation? Tap <b>Library</b> first." },
      { h: 'Set the switches', b: ['Turn <b>Automation</b> on.', 'Turn the other switches off.'], pic: card('app', 'When ' + tok('Messages', false, 'message') + ' is ' + tok('Opened') + line('Automation', sw(true, true)) + line('Notify', sw(false))) },
      { h: 'Add the first box', b: findAction('Get Contents of URL'), pic: search('Search') },
      paste('next'),
      { h: 'Add the number box', b: ['Tap <b>Search</b>. Find <b>Get Dictionary Value</b> and tap it.', 'Tap <b>Key</b> and type <b>to</b>.', 'Tap the blue tick.'], pic: value('to', { name: true }) },
      { h: 'Add the words box', b: ['Find <b>Get Dictionary Value</b> again and tap it.', 'Tap <b>Key</b> and type <b>text</b>.', 'Tap the blue tick.'], pic: value('to') + value('text', { name: true, wrong: true }) },
      { h: 'Is the icon green or orange?', b: ['Look at <b>Contents of URL</b> in the <b>text</b> box.', '<b>Green:</b> tap <b>Next</b> twice.', '<b>Orange:</b> tap it, then tap <b>Select Variable</b>.'], pic: value('to') + value('text', { from: true, wrong: true }), note: "Don't tap the grey &#10005;. It deletes the box." },
      { h: 'Pick the green one', b: ['Tap the green label just under the <b>web address</b> box.'], pic: getUrl('https://...') + pick('get', 'Contents of URL', true) + value('to') + pick('dict', 'Contents of URL'), note: 'Both boxes should now have a green icon.' },
      { h: 'Add If', b: ['Tap <b>Search</b>. Find <b>If</b> and tap it.', 'Set the end to <b>has any value</b>.'], pic: value('text') + ifBox(true) + otherwise, note: 'You only need one condition. Leave <b>+</b> alone.' },
      { h: 'Add Send Message', b: findAction('Send Message'), pic: search('Search') },
      { h: 'Drag it up', b: ['Press and hold the <b>Send</b> box.', 'Drag it between <b>If</b> and <b>Otherwise</b>.'], pic: ifBox() + send(tok('Message'), tok('Recipients'), '', 'hit') + otherwise },
      { h: 'Put the words in', b: ['Tap <b>Message</b>, then <b>Select Variable</b>.', 'Tap the orange label just under the <b>text</b> box.'], pic: value('text') + pick('dict', 'Dictionary Value', true) + ifBox() + send(tok('Message', true), tok('Recipients')) },
      { h: 'Put the number in', b: ['<b>Press and hold</b> Recipients for a second.', 'Tap <b>Select Variable</b>.', 'Tap the orange label just under the <b>to</b> box.'], pic: value('to') + pick('dict', 'Contents of URL', true) + value('text') + ifBox() + send(WORDS, tok('Recipients', true)), note: 'If a <b>To:</b> screen opens, tap &#10005; and hold for longer.' },
      { h: 'Send without asking', b: ['Tap the small arrow in the <b>Send</b> box.', 'Turn off <b>Show Compose Sheet</b>.'], pic: send(WORDS, NUMBER, arrow(true, true) + line('Show Compose Sheet', sw(false, true))) },
      { h: 'Does yours match?', b: ['Check the order and the icon colours.', 'Tap <b>&lsaquo;</b> at the top left to save.'], pic: save + getUrl('https://...') + value('to') + value('text') + ifBox() + send(WORDS, NUMBER) + otherwise, note: 'The blue names can be different. The icon colours matter.' },
      { h: 'Try it', b: ['Ask Claude to text <b>your own number</b>.', 'Open one of the apps you picked.', 'If your iPhone asks, tap <b>Always Allow</b>.'], check: 'checked' },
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
      await navigator.clipboard.writeText(address(what));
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
      else if (time) out.textContent = 'Your iPhone last checked for texts to send at ' + time + '. If the test text arrived, sending works. If not, go back to Does yours match?';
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
      make('p', 'Do reading first. Each screen is one small job. The place to tap has an orange outline.');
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
    if (s.b.length > 1) make('ol', s.b.map((job) => '<li>' + job + '</li>').join(''));
    else make('p', s.b[0]);
    if (s.pic) make('div', s.pic, 'pic').setAttribute('aria-hidden', 'true');
    if (s.note) make('p', s.note, 'small');
    if (s.copy) button('Copy', (b) => copy(b, s.copy), 'main');
    if (s.check) {
      button('Did it work?', () => check(out, s.check), 'main');
      const out = make('p', '');
      out.setAttribute('role', 'status');
    }
    if (n && !s.check) make('p', 'Made a mistake? In Shortcuts, tap the curved <b>undo</b> arrow at the bottom left.', 'small tip');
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
