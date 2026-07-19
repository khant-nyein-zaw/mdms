import { NestFactory } from '@nestjs/core';
import { PublicTrackingServiceModule } from './public-tracking-service.module';

async function bootstrap() {
  const app = await NestFactory.create(PublicTrackingServiceModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
