import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const nestCli = JSON.parse(readFileSync('nest-cli.json', 'utf8'));
const rootApp = nestCli.root; // e.g. "apps/mdms"
const ok = existsSync(join(rootApp, 'src', 'main.ts'));
if (!ok) {
  console.error(`FAIL: nest-cli root "${rootApp}" has no src/main.ts`);
  process.exit(1);
}
console.log('PASS: nest-cli root exists');
