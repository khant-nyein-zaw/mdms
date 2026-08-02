import {
  CreateOrderDto,
  CreateOrderPayload,
  INGESTION_PATTERNS,
  Role,
} from '@mdms/shared';
import { Controller, Post, Body, Inject, UseGuards, Req } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { JwtAuthGuard } from '../auth/jwt-auth-guard';
import type { Request } from 'express';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('orders')
export class OrdersController {
  constructor(
    @Inject('INGESTION_SERVICE') private readonly client: ClientProxy,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  create(
    @Body() createOrderDto: CreateOrderDto,
    @Req() req: Request & { user: { id: string; role: Role } },
  ) {
    return firstValueFrom(
      this.client.send<unknown, CreateOrderPayload>(
        INGESTION_PATTERNS.CREATE_ORDER,
        { ...createOrderDto, triggeredBy: req.user.id },
      ),
    );
  }
}
