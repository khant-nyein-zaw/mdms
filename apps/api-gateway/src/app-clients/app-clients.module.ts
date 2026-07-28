import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'INGESTION_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.INGESTION_SERVICE_HOST ?? '127.0.0.1',
          port: Number(process.env.INGESTION_SERVICE_PORT ?? 3001),
        },
      },
      {
        name: 'PUBLIC_TRACKING_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.PUBLIC_TRACKING_SERVICE_HOST ?? '127.0.0.1',
          port: Number(process.env.PUBLIC_TRACKING_SERVICE_PORT ?? 3002),
        },
      },
      {
        name: 'DELIVERY_TRACKING_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.DELIVERY_TRACKING_SERVICE_HOST ?? '127.0.0.1',
          port: Number(process.env.DELIVERY_TRACKING_SERVICE_PORT ?? 3003),
        },
      },
      {
        name: 'NOTIFICATION_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.NOTIFICATION_SERVICE_HOST ?? '127.0.0.1',
          port: Number(process.env.NOTIFICATION_SERVICE_PORT ?? 3004),
        },
      },
    ]),
  ],
  exports: [ClientsModule],
})
export class AppClientsModule {}
