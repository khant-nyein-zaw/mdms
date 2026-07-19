import { existsSync } from 'node:fs';

const required = [
  'apps/public-pwa/package.json',
  'apps/public-pwa/src/main.tsx',
  'apps/public-pwa/public/manifest.webmanifest',
];
const missing = required.filter((p) => !existsSync(p));
if (missing.length) {
  console.error('FAIL missing:', missing.join(', '));
  process.exit(1);
}
console.log('PASS: public-pwa scaffold present');
