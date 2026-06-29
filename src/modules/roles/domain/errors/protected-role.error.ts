import { HttpStatus } from '@nestjs/common';
import { ApplicationError } from '../../../../shared/errors/application.error';

export class ProtectedRoleError extends ApplicationError {
  readonly codeName = 'PROTECTED_ROLE';
  readonly status = HttpStatus.FORBIDDEN;

  constructor(name: string) {
    super(`Role "${name}" is protected and cannot be modified or assigned`);
  }
}
