// Shows a QR code that opens the relay's copy page on the iPhone.
import qrcode from 'qrcode-terminal';
import { pathToFileURL } from 'node:url';
import { dataDir, readConfig } from './config.js';

export function showPhoneCode(config) {
  console.log('\nScan this with the iPhone camera and open it in Safari. It contains a key, so don\'t share a picture of it.\n');
  qrcode.generate(`${config.url}/setup#${encodeURIComponent(config.phoneKey)}`, { small: true });
  console.log('\nThen follow "Set up the iPhone" in README.md.');
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const config = readConfig(dataDir());
  if (config?.url) showPhoneCode(config);
  else {
    console.error('Run `npm run setup` first.');
    process.exitCode = 1;
  }
}
