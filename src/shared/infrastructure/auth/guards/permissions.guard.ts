import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import {
  PERMISSIONS_KEY,
  PermissionMetadata,
  PermissionMode,
} from '../decorators/permissions.decorator';
import { UserRole } from '../enums/user-role.enum';
import { AuthenticatedUser } from '../types/authenticated-user';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const metadata = this.reflector.getAllAndOverride<PermissionMetadata>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!metadata || metadata.codes.length === 0) {
      return true;
    }

    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthenticatedUser }>();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException();
    }

    if (user.role === UserRole.ADMIN) {
      return true;
    }

    const { codes, mode } = metadata;
    const granted =
      mode === PermissionMode.ANY
        ? codes.some((code) => user.permissions.includes(code))
        : codes.every((code) => user.permissions.includes(code));

    if (!granted) {
      throw new ForbiddenException(
        mode === PermissionMode.ALL
          ? `Missing required permissions: ${codes.join(', ')}`
          : `Requires at least one of: ${codes.join(', ')}`,
      );
    }

    return true;
  }
}
