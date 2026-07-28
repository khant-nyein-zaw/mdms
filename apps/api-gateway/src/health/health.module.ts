import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { AppClientsModule } from '../app-clients/app-clients.module';

@Module({
  controllers: [HealthController],
  imports: [AppClientsModule],
})
export class HealthModule {}
