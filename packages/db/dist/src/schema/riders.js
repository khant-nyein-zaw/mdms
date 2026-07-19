"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.riders = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
const users_1 = require("./users");
exports.riders = (0, pg_core_1.pgTable)('riders', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    userId: (0, pg_core_1.uuid)('user_id').references(() => users_1.users.id),
    vehicleType: (0, pg_core_1.text)('vehicle_type', { enum: ['BIKE', 'CAR', 'VAN'] }).notNull(),
    currentStatus: (0, pg_core_1.text)('current_status', { enum: ['AVAILABLE', 'BUSY', 'OFFLINE'] }).notNull(),
});
//# sourceMappingURL=riders.js.map