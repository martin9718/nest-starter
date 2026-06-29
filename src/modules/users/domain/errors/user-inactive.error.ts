import { HttpStatus } from '@nestjs/common';
import { ApplicationError } from '../../../../shared/errors/application.error';

export class UserInactiveError extends ApplicationError {
  readonly codeName = 'USER_INACTIVE';
  readonly status = HttpStatus.FORBIDDEN;

  constructor() {
    super('This account is disabled');
  }
}
