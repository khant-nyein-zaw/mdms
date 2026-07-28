import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { DELIVERY_TRACKING_PATTERNS } from '@mdms/shared';

@Controller()
export class DeliveryTrackingServiceController {
  @MessagePattern(DELIVERY_TRACKING_PATTERNS.PING)
  ping() {
    return { ok: true, service: 'delivery-tracking' };
  }
}
