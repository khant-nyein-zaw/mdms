import { OrderStatus } from '../enums/order-status.enum';

export const canTransition = (from: OrderStatus, to: OrderStatus) => {
  switch (from) {
    case OrderStatus.MANIFESTED:
      return to === OrderStatus.PENDING_PICKUP;
    case OrderStatus.PENDING_PICKUP:
      return to === OrderStatus.IN_TRANSIT || to === OrderStatus.NOT_PICKED_UP;
    case OrderStatus.NOT_PICKED_UP:
      return to === OrderStatus.PENDING_PICKUP;
    case OrderStatus.IN_TRANSIT:
      return (
        to === OrderStatus.OUT_FOR_DELIVERY ||
        to === OrderStatus.DELIVERY_FAILED
      );
    case OrderStatus.OUT_FOR_DELIVERY:
      return to === OrderStatus.DELIVERED || to === OrderStatus.DELIVERY_FAILED;
    case OrderStatus.DELIVERY_FAILED:
      return to === OrderStatus.OUT_FOR_DELIVERY;
    case OrderStatus.DELIVERED:
      return false;
  }
};
