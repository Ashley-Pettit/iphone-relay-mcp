// Where the connector keeps its relay address, keys and saved messages.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export function dataDir() {
  const dir = process.env.IPHONE_RELAY_DIR || path.join(os.homedir(), '.iphone-relay');
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  return dir;
}

const file = (dir) => path.join(dir, 'config.json');

/** { url, pcKey, phoneKey, countryCode } or null before setup. */
export function readConfig(dir) {
  if (!fs.existsSync(file(dir))) return null;
  return JSON.parse(fs.readFileSync(file(dir), 'utf8'));
}

export function writeConfig(dir, config) {
  fs.writeFileSync(file(dir), `${JSON.stringify(config, null, 2)}\n`, { mode: 0o600 });
}
