import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiErrorResponse } from '../../../../../shared/infrastructure/http/swagger/api-error-response.decorator';
import { AuthTokens } from '../../../application/auth-tokens';
import { RefreshTokenUseCase } from '../../../application/refresh-token.use-case';
import { AuthTokensResponseDto } from '../dtos/auth-tokens-response.dto';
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
  @ApiOkResponse({ type: AuthTokensResponseDto })
  @ApiErrorResponse(400, 'Validation failed')
  @ApiErrorResponse(401, 'Invalid or expired refresh token')
  execute(@Body() dto: RefreshTokenHttpDto): Promise<AuthTokens> {
    return this.refreshToken.execute(dto.refreshToken);
  }
}
