import { HttpStatus } from '@nestjs/common';
import { ApplicationError } from '../../../../shared/errors/application.error';

export class RoleNameAlreadyExistsError extends ApplicationError {
  readonly codeName = 'ROLE_NAME_ALREADY_EXISTS';
  readonly status = HttpStatus.CONFLICT;

  constructor(name: string) {
    super(`Role with name "${name}" already exists`);
  }
}
