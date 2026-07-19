import { readFileSync } from 'node:fs';

const readme = readFileSync('README.md', 'utf8');
const claude = readFileSync('CLAUDE.md', 'utf8');
const needles = ['pnpm-workspace', 'docker compose', 'admin-pwa', 'public-pwa', '@mdms/db'];
const missing = needles.filter((n) => !readme.includes(n) || !claude.includes(n));
if (missing.length) {
  console.error('FAIL docs missing mentions:', missing.join(', '));
  process.exit(1);
}
console.log('PASS: docs mention monorepo setup');
