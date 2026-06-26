import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiNoContentResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiErrorResponse } from '../../../../../shared/infrastructure/http/swagger/api-error-response.decorator';
import { LogoutUseCase } from '../../../application/logout.use-case';
import { RefreshTokenHttpDto } from '../dtos/refresh-token.http-dto';

@ApiTags('auth')
@Controller('auth')
export class LogoutController {
  constructor(private readonly logout: LogoutUseCase) {}

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Log out',
    description: 'Revokes the given refresh token. Idempotent.',
  })
  @ApiNoContentResponse({ description: 'Refresh token revoked' })
  @ApiErrorResponse(400, 'Validation failed')
  execute(@Body() dto: RefreshTokenHttpDto): Promise<void> {
    return this.logout.execute(dto.refreshToken);
  }
}
