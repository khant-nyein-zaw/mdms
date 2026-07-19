import { Controller, Get } from '@nestjs/common';
import { DeliveryTrackingServiceService } from './delivery-tracking-service.service';

@Controller()
export class DeliveryTrackingServiceController {
  constructor(private readonly deliveryTrackingServiceService: DeliveryTrackingServiceService) {}

  @Get()
  getHello(): string {
    return this.deliveryTrackingServiceService.getHello();
  }
}
