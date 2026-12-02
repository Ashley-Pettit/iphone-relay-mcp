// One-time setup: put the relay on the user's Cloudflare account and save its address and keys here.
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { dataDir, readConfig, writeConfig } from './config.js';
import { showPhoneCode } from './phone.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const cli = path.join(root, 'node_modules', 'wrangler', 'bin', 'wrangler.js');

function wrangler(args, { input, show = true, live = false } = {}) {
  const res = spawnSync(process.execPath, [cli, ...args], {
    cwd: root,
    input,
    encoding: 'utf8',
    stdio: [input == null ? 'inherit' : 'pipe', live ? 'inherit' : 'pipe', 'inherit'],
    env: { ...process.env, WRANGLER_SEND_METRICS: 'false' },
  });
  if (show) process.stdout.write(res.stdout ?? '');
  return { ok: res.status === 0, out: res.stdout ?? '' };
}

function stop(message) {
  console.error(`\n${message}`);
  process.exit(1);
}

const dir = dataDir();
const key = () => randomBytes(32).toString('base64url');
// Running setup again keeps the same keys, so the iPhone doesn't need changing.
const config = { pcKey: key(), phoneKey: key(), ...readConfig(dir) };
const { values } = parseArgs({ options: { country: { type: 'string' } } });
if (values.country) config.countryCode = values.country.replace(/^\+/, '');
if (!/^[1-9]\d{0,2}$/.test(config.countryCode ?? '')) stop('Add your phone country code, for example: npm run setup -- --country 44');

console.log('Checking your Cloudflare sign-in...');
if (!/"loggedIn":\s*true/.test(wrangler(['whoami', '--json'], { show: false }).out)) {
  console.log('A browser window will open. Sign in to Cloudflare and allow access.');
  if (!wrangler(['login'], { live: true }).ok) stop('Sign-in did not finish. Run `npm run setup` again.');
}

console.log('\nPutting the relay on your Cloudflare account...');
const deployed = wrangler(['deploy']);
if (!deployed.ok) stop('The relay was not deployed. The reason is shown above.');
const url = /https:\/\/[a-z0-9.-]+\.workers\.dev/i.exec(deployed.out)?.[0];
if (!url) stop('The relay was deployed, but its workers.dev address was not shown.');

// Until the keys are in place the relay refuses everything.
if (!wrangler(['secret', 'bulk'], { input: JSON.stringify({ PC_KEY: config.pcKey, PHONE_KEY: config.phoneKey }) }).ok) {
  stop('The relay was deployed, but its keys were not saved. Run `npm run setup` again.');
}

config.url = url;
writeConfig(dir, config);
console.log(`\nRelay ready. Its address and keys are saved in ${dir}.`);
showPhoneCode(config);
