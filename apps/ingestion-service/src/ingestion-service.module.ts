import { Module } from '@nestjs/common';
import { IngestionServiceController } from './ingestion-service.controller';
import { OrdersModule } from './orders/orders.module';

@Module({
  imports: [OrdersModule],
  controllers: [IngestionServiceController],
})
export class IngestionServiceModule {}
