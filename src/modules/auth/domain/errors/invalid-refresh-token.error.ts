import { HttpStatus } from '@nestjs/common';
import { ApplicationError } from '../../../../shared/errors/application.error';

export class InvalidRefreshTokenError extends ApplicationError {
  readonly codeName = 'INVALID_REFRESH_TOKEN';
  readonly status = HttpStatus.UNAUTHORIZED;

  constructor() {
    super('Invalid or expired refresh token');
  }
}
