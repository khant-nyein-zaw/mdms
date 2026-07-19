import { Injectable } from '@nestjs/common';
import { OrderStatus } from '@mdms/shared';

@Injectable()
export class ApiGatewayService {
  readonly bootstrapStatus = OrderStatus.MANIFESTED;

  getHello(): string {
    return `MDMS API Gateway (${this.bootstrapStatus})`;
  }
}
