import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ClientsModuleConfig } from './clients.module';
import './db-resolve';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    AuthModule,
    UsersModule,
    ClientsModuleConfig,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
  ],
})
export class ApiGatewayModule {}
