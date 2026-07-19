"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.orders = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
const riders_1 = require("./riders");
exports.orders = (0, pg_core_1.pgTable)('orders', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    trackingId: (0, pg_core_1.text)('tracking_id').unique().notNull(),
    barcodeData: (0, pg_core_1.text)('barcode_data').notNull(),
    currentStatus: (0, pg_core_1.text)('current_status').notNull(),
    riderId: (0, pg_core_1.uuid)('rider_id').references(() => riders_1.riders.id),
    senderName: (0, pg_core_1.text)('sender_name').notNull(),
    senderAddress: (0, pg_core_1.text)('sender_address').notNull(),
    recipientName: (0, pg_core_1.text)('recipient_name').notNull(),
    recipientAddress: (0, pg_core_1.text)('recipient_address').notNull(),
    packageDetails: (0, pg_core_1.text)('package_details'),
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at').defaultNow().notNull(),
});
//# sourceMappingURL=orders.js.map