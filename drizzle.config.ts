import { defineConfig, type Config } from 'drizzle-kit';
import * as dotenv from 'dotenv';
dotenv.config();

const config: Config = defineConfig({
  schema: './packages/db/src/schema',
  out: './packages/db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
  verbose: true,
  strict: true,
});

export default config;
