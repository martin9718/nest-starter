import { HttpStatus } from '@nestjs/common';
import { ApplicationError } from '../../../../shared/errors/application.error';

export class UserNotFoundError extends ApplicationError {
  readonly codeName = 'USER_NOT_FOUND';
  readonly status = HttpStatus.NOT_FOUND;

  constructor(id: string) {
    super(`User with id "${id}" not found`);
  }
}
