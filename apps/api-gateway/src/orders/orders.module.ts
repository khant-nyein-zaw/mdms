import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { AppClientsModule } from '../app-clients/app-clients.module';

@Module({
  controllers: [OrdersController],
  imports: [AppClientsModule],
})
export class OrdersModule {}
