import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiErrorResponse } from '../../../../../shared/infrastructure/http/swagger/api-error-response.decorator';
import { AuthSession } from '../../../application/dtos/auth-session.dto';
import { RefreshTokenUseCase } from '../../../application/refresh-token.use-case';
import { AuthSessionResponseDto } from '../dtos/auth-session-response.dto';
import { RefreshTokenHttpDto } from '../dtos/refresh-token.http-dto';

@ApiTags('auth')
@Controller('auth')
export class RefreshTokenController {
  constructor(private readonly refreshToken: RefreshTokenUseCase) {}

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Refresh tokens',
    description:
      'Exchanges a valid refresh token for a new access + refresh token pair (the old refresh token is revoked).',
  })
  @ApiOkResponse({ type: AuthSessionResponseDto })
  @ApiErrorResponse(400, 'Validation failed')
  @ApiErrorResponse(401, 'Invalid or expired refresh token')
  execute(@Body() dto: RefreshTokenHttpDto): Promise<AuthSession> {
    return this.refreshToken.execute(dto.refreshToken);
  }
}
