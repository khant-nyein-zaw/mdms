import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from './schema';
export declare const db: NodePgDatabase<typeof schema>;
export * from './schema';
