import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { NOTIFICATION_PATTERNS } from '@mdms/shared';

@Controller()
export class NotificationServiceController {
  @MessagePattern(NOTIFICATION_PATTERNS.PING)
  ping() {
    return { ok: true, service: 'notification' };
  }
}
