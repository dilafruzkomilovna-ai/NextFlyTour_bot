import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole, User } from '@prisma/client';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { Request } from 'express';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) return true;

    const { user } = context.switchToHttp().getRequest<Request & { user: User }>();
    if (!user) throw new ForbiddenException('Unauthorized');

    const roleHierarchy: UserRole[] = ['USER', 'MODERATOR', 'ADMIN', 'SUPER_ADMIN'];
    const userRoleIndex = roleHierarchy.indexOf(user.role);
    const hasRole = requiredRoles.some((role) => userRoleIndex >= roleHierarchy.indexOf(role));

    if (!hasRole) throw new ForbiddenException('Insufficient permissions');
    return true;
  }
}
