import { Test, TestingModule } from '@nestjs/testing';
import { PublicTrackingServiceController } from './public-tracking-service.controller';
import { PublicTrackingServiceService } from './public-tracking-service.service';

describe('PublicTrackingServiceController', () => {
  let publicTrackingServiceController: PublicTrackingServiceController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [PublicTrackingServiceController],
      providers: [PublicTrackingServiceService],
    }).compile();

    publicTrackingServiceController = app.get<PublicTrackingServiceController>(PublicTrackingServiceController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(publicTrackingServiceController.getHello()).toBe('Hello World!');
    });
  });
});
