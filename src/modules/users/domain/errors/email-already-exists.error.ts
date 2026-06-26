import { HttpStatus } from '@nestjs/common';
import { ApplicationError } from '../../../../shared/errors/application.error';

export class EmailAlreadyExistsError extends ApplicationError {
  readonly codeName = 'EMAIL_ALREADY_EXISTS';
  readonly status = HttpStatus.CONFLICT;

  constructor(email: string) {
    super(`Email "${email}" is already registered`);
  }
}
