import { ApiProperty } from '@nestjs/swagger';

export class ErrorResponseDto {
  @ApiProperty({ example: 404 })
  statusCode: number;

  @ApiProperty({ example: 'NOT_FOUND' })
  codeName: string;

  @ApiProperty({
    description: 'Error message, or a list of validation messages',
    oneOf: [
      { type: 'string', example: 'Resource not found' },
      { type: 'array', items: { type: 'string' } },
    ],
  })
  message: string | string[];

  @ApiProperty({ example: '2026-06-26T00:03:50.841Z' })
  timestamp: string;

  @ApiProperty({ example: '/resource/123' })
  path: string;
}
