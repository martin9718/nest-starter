import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiErrorResponse } from '../../../../../shared/infrastructure/http/swagger/api-error-response.decorator';
import { AuthTokens } from '../../../application/auth-tokens';
import { LoginUseCase } from '../../../application/login.use-case';
import { AuthTokensResponseDto } from '../dtos/auth-tokens-response.dto';
import { LoginHttpDto } from '../dtos/login.http-dto';

@ApiTags('auth')
@Controller('auth')
export class LoginController {
  constructor(private readonly login: LoginUseCase) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Log in',
    description:
      'Verifies the credentials and returns access + refresh tokens.',
  })
  @ApiOkResponse({ type: AuthTokensResponseDto })
  @ApiErrorResponse(400, 'Validation failed')
  @ApiErrorResponse(401, 'Invalid credentials')
  execute(@Body() dto: LoginHttpDto): Promise<AuthTokens> {
    return this.login.execute(dto);
  }
}
