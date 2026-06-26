import { HttpStatus } from '@nestjs/common';
import { ApplicationError } from '../../../../shared/errors/application.error';

export class RoleNotFoundError extends ApplicationError {
  readonly codeName = 'ROLE_NOT_FOUND';
  readonly status = HttpStatus.NOT_FOUND;

  constructor(id: string) {
    super(`Role with id "${id}" not found`);
  }
}
