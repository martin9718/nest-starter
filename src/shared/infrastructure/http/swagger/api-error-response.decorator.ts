import { applyDecorators } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import { ErrorResponseDto } from '../dtos/error-response.dto';

export function ApiErrorResponse(status: number, description?: string) {
  return applyDecorators(
    ApiResponse({ status, description, type: ErrorResponseDto }),
  );
}
