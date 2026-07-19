import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { orders } from './orders';
import { users } from './users';

export const statusLogs = pgTable('status_logs', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderId: uuid('order_id').references(() => orders.id),
  statusChanged: text('status_changed').notNull(),
  triggeredBy: uuid('triggered_by').references(() => users.id),
  timestamp: timestamp('timestamp').defaultNow().notNull(),
  remarks: text('remarks'),
  signatureUrl: text('signature_url'),
});
