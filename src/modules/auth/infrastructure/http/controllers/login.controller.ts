import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiErrorResponse } from '../../../../../shared/infrastructure/http/swagger/api-error-response.decorator';
import { AuthSession } from '../../../application/dtos/auth-session.dto';
import { LoginUseCase } from '../../../application/login.use-case';
import { AuthSessionResponseDto } from '../dtos/auth-session-response.dto';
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
      'Verifies the credentials and returns the user with access + refresh tokens.',
  })
  @ApiOkResponse({ type: AuthSessionResponseDto })
  @ApiErrorResponse(400, 'Validation failed')
  @ApiErrorResponse(401, 'Invalid credentials')
  execute(@Body() dto: LoginHttpDto): Promise<AuthSession> {
    return this.login.execute(dto);
  }
}
