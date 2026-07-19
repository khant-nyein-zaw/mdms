import { Module } from '@nestjs/common';
import { DeliveryTrackingServiceController } from './delivery-tracking-service.controller';
import { DeliveryTrackingServiceService } from './delivery-tracking-service.service';

@Module({
  imports: [],
  controllers: [DeliveryTrackingServiceController],
  providers: [DeliveryTrackingServiceService],
})
export class DeliveryTrackingServiceModule {}
