import { Injectable } from '@nestjs/common';

@Injectable()
export class PublicTrackingServiceService {
  getHello(): string {
    return 'Hello World!';
  }
}
