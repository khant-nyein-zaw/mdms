import { NestFactory } from '@nestjs/core';
import { DeliveryTrackingServiceModule } from './delivery-tracking-service.module';

async function bootstrap() {
  const app = await NestFactory.create(DeliveryTrackingServiceModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
