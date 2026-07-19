import { ApiGatewayService } from './api-gateway.service';
import { OrderStatus } from '@mdms/shared';

describe('ApiGatewayService', () => {
  let service: ApiGatewayService;

  beforeEach(() => {
    service = new ApiGatewayService();
  });

  it('exposes manifested as the default bootstrap status constant', () => {
    expect(service.bootstrapStatus).toBe(OrderStatus.MANIFESTED);
  });
});
