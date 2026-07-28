import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import './db-resolve';
import { ConfigModule } from '@nestjs/config';
import { HealthModule } from './health/health.module';
import { AppClientsModule } from './app-clients/app-clients.module';

@Module({
  imports: [
    AuthModule,
    UsersModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    HealthModule,
    AppClientsModule,
  ],
})
export class ApiGatewayModule {}
