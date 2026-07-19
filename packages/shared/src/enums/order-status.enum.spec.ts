import { OrderStatus } from './order-status.enum';

describe('OrderStatus', () => {
  it('includes every SRS lifecycle state', () => {
    expect(Object.values(OrderStatus).sort()).toEqual(
      [
        'DELIVERED',
        'DELIVERY_FAILED',
        'IN_TRANSIT',
        'MANIFESTED',
        'NOT_PICKED_UP',
        'OUT_FOR_DELIVERY',
        'PENDING_PICKUP',
      ].sort(),
    );
  });
});
