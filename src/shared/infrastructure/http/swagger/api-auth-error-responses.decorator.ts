import { applyDecorators } from '@nestjs/common';
import { ApiErrorResponse } from './api-error-response.decorator';

export function ApiAuthErrorResponses() {
  return applyDecorators(
    ApiErrorResponse(401, 'Missing, invalid or expired token'),
    ApiErrorResponse(403, 'Insufficient permissions'),
  );
}
