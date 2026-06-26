import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiErrorResponse } from '../../../../../shared/infrastructure/http/swagger/api-error-response.decorator';
import { LoginResult, LoginUseCase } from '../../../application/login.use-case';
import { LoginHttpDto } from '../dtos/login.http-dto';
import { LoginResponseDto } from '../dtos/login-response.dto';

@ApiTags('auth')
@Controller('auth')
export class LoginController {
  constructor(private readonly login: LoginUseCase) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Log in',
    description: 'Verifies the credentials and returns a JWT access token.',
  })
  @ApiOkResponse({ type: LoginResponseDto })
  @ApiErrorResponse(400, 'Validation failed')
  @ApiErrorResponse(401, 'Invalid credentials')
  execute(@Body() dto: LoginHttpDto): Promise<LoginResult> {
    return this.login.execute(dto);
  }
}
