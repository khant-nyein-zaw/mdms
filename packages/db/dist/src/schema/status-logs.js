"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.statusLogs = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
const orders_1 = require("./orders");
const users_1 = require("./users");
exports.statusLogs = (0, pg_core_1.pgTable)('status_logs', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    orderId: (0, pg_core_1.uuid)('order_id').references(() => orders_1.orders.id),
    statusChanged: (0, pg_core_1.text)('status_changed').notNull(),
    triggeredBy: (0, pg_core_1.uuid)('triggered_by').references(() => users_1.users.id),
    timestamp: (0, pg_core_1.timestamp)('timestamp').defaultNow().notNull(),
    remarks: (0, pg_core_1.text)('remarks'),
    signatureUrl: (0, pg_core_1.text)('signature_url'),
});
//# sourceMappingURL=status-logs.js.map