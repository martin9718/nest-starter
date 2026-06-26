import { HttpStatus } from '@nestjs/common';

export abstract class ApplicationError extends Error {
  abstract readonly codeName: string;
  abstract readonly status: HttpStatus;

  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
  }
}
