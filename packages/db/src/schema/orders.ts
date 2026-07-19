import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { riders } from './riders';

export const orders = pgTable('orders', {
  id: uuid('id').primaryKey().defaultRandom(),
  trackingId: text('tracking_id').unique().notNull(),
  barcodeData: text('barcode_data').notNull(),
  currentStatus: text('current_status').notNull(),
  riderId: uuid('rider_id').references(() => riders.id),
  senderName: text('sender_name').notNull(),
  senderAddress: text('sender_address').notNull(),
  recipientName: text('recipient_name').notNull(),
  recipientAddress: text('recipient_address').notNull(),
  packageDetails: text('package_details'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
