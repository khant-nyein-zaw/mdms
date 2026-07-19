import { NestFactory } from '@nestjs/core';
import { DeliveryTrackingServiceModule } from './delivery-tracking-service.module';

async function bootstrap() {
  const app = await NestFactory.create(DeliveryTrackingServiceModule);
  await app.listen(process.env.PORT ?? 3002);
}
bootstrap();
