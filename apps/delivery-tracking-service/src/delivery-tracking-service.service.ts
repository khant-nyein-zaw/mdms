import { Injectable } from '@nestjs/common';

@Injectable()
export class DeliveryTrackingServiceService {
  getHello(): string {
    return 'Hello World!';
  }
}
