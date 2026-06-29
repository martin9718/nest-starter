import { HttpStatus } from '@nestjs/common';
import { ApplicationError } from '../../../../shared/errors/application.error';

export class PermissionNotFoundError extends ApplicationError {
  readonly codeName = 'PERMISSION_NOT_FOUND';
  readonly status = HttpStatus.NOT_FOUND;

  constructor(code: string) {
    super(`Permission with code "${code}" not found`);
  }
}
