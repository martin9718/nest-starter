import { HttpStatus } from '@nestjs/common';
import { ApplicationError } from '../../../../shared/errors/application.error';

export class InvalidCredentialsError extends ApplicationError {
  readonly codeName = 'INVALID_CREDENTIALS';
  readonly status = HttpStatus.UNAUTHORIZED;

  constructor() {
    super('Invalid email or password');
  }
}
