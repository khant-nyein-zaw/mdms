import { pgTable, text, uuid } from 'drizzle-orm/pg-core';
import { users } from './users';

export const riders = pgTable('riders', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .references(() => users.id)
    .unique(),
  vehicleType: text('vehicle_type', { enum: ['BIKE', 'CAR', 'VAN'] }).notNull(),
  currentStatus: text('current_status', {
    enum: ['AVAILABLE', 'BUSY', 'OFFLINE'],
  }).notNull(),
});
