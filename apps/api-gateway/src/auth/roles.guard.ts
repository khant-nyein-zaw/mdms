import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { User } from '../users/users.service';
import { Role } from '@mdms/shared';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}
  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const { user } = context.switchToHttp().getRequest<{ user: User }>();
    return requiredRoles?.some((role) => user.role === role) ?? false;
  }
}
