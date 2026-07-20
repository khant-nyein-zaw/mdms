import { OrderStatus } from '../enums/order-status.enum';
import { canTransition } from './order-status-transitions';

const ALLOWED: ReadonlyArray<readonly [OrderStatus, OrderStatus]> = [
  [OrderStatus.MANIFESTED, OrderStatus.PENDING_PICKUP],
  [OrderStatus.PENDING_PICKUP, OrderStatus.IN_TRANSIT],
  [OrderStatus.PENDING_PICKUP, OrderStatus.NOT_PICKED_UP],
  [OrderStatus.NOT_PICKED_UP, OrderStatus.PENDING_PICKUP],
  [OrderStatus.IN_TRANSIT, OrderStatus.OUT_FOR_DELIVERY],
  [OrderStatus.IN_TRANSIT, OrderStatus.DELIVERY_FAILED],
  [OrderStatus.OUT_FOR_DELIVERY, OrderStatus.DELIVERED],
  [OrderStatus.OUT_FOR_DELIVERY, OrderStatus.DELIVERY_FAILED],
  [OrderStatus.DELIVERY_FAILED, OrderStatus.OUT_FOR_DELIVERY],
];

describe('canTransition', () => {
  const statuses = Object.values(OrderStatus) as OrderStatus[];

  it.each(ALLOWED)('allows %s → %s', (from, to) => {
    expect(canTransition(from, to)).toBe(true);
  });

  it('rejects every other pair, including DELIVERED as terminal', () => {
    const allowed = new Set(ALLOWED.map(([from, to]) => `${from}->${to}`));

    for (const from of statuses) {
      for (const to of statuses) {
        if (allowed.has(`${from}->${to}`)) continue;
        expect(canTransition(from, to)).toBe(false);
      }
    }
  });
});
