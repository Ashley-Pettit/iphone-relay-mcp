// Shows a QR code that opens the step-by-step guide on the iPhone.
import qrcode from 'qrcode-terminal';
import { pathToFileURL } from 'node:url';
import { dataDir, readConfig } from './config.js';

export function showPhoneCode(config) {
  console.log('\nScan this with the iPhone camera and open it in Safari. It contains a key, so don\'t share a picture of it.\n');
  qrcode.generate(`${config.url}/setup#${encodeURIComponent(config.phoneKey)}`, { small: true });
  console.log('\nThe page walks you through the rest on the phone.');
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const config = readConfig(dataDir());
  if (config?.url) showPhoneCode(config);
  else {
    console.error('Run `npm run setup` first.');
    process.exitCode = 1;
  }
}
