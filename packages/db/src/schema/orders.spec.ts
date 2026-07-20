import { getTableName } from 'drizzle-orm';
import { orders } from './orders';

describe('orders table', () => {
  it('maps to the orders relation name from SRS §4.1.3', () => {
    expect(getTableName(orders)).toBe('orders');
  });
});
