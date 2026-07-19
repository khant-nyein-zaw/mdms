import { readFileSync, existsSync } from 'node:fs';

if (!existsSync('.env.example')) {
  console.error('FAIL: .env.example missing');
  process.exit(1);
}
const example = readFileSync('.env.example', 'utf8');
if (!example.includes('DATABASE_URL=')) {
  console.error('FAIL: .env.example missing DATABASE_URL');
  process.exit(1);
}
if (!existsSync('docker-compose.yml')) {
  console.error('FAIL: docker-compose.yml missing');
  process.exit(1);
}
console.log('PASS: db env scaffolding present');
