import { Module } from '@nestjs/common';
import { PublicTrackingServiceController } from './public-tracking-service.controller';
import { PublicTrackingServiceService } from './public-tracking-service.service';

@Module({
  imports: [],
  controllers: [PublicTrackingServiceController],
  providers: [PublicTrackingServiceService],
})
export class PublicTrackingServiceModule {}
