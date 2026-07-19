import { Test, TestingModule } from '@nestjs/testing';
import { DeliveryTrackingServiceController } from './delivery-tracking-service.controller';
import { DeliveryTrackingServiceService } from './delivery-tracking-service.service';

describe('DeliveryTrackingServiceController', () => {
  let deliveryTrackingServiceController: DeliveryTrackingServiceController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [DeliveryTrackingServiceController],
      providers: [DeliveryTrackingServiceService],
    }).compile();

    deliveryTrackingServiceController = app.get<DeliveryTrackingServiceController>(DeliveryTrackingServiceController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(deliveryTrackingServiceController.getHello()).toBe('Hello World!');
    });
  });
});
