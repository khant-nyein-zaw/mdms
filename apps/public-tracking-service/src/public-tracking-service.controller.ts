import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { PUBLIC_TRACKING_PATTERNS } from '@mdms/shared';

@Controller()
export class PublicTrackingServiceController {
  @MessagePattern(PUBLIC_TRACKING_PATTERNS.PING)
  ping() {
    return { ok: true, service: 'public-tracking' };
  }
}
