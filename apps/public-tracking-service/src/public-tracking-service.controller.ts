import { Controller, Get } from '@nestjs/common';
import { PublicTrackingServiceService } from './public-tracking-service.service';

@Controller()
export class PublicTrackingServiceController {
  constructor(private readonly publicTrackingServiceService: PublicTrackingServiceService) {}

  @Get()
  getHello(): string {
    return this.publicTrackingServiceService.getHello();
  }
}
