import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { User } from '../../../../../shared/infrastructure/auth/decorators/user.decorator';
import { JwtAuthGuard } from '../../../../../shared/infrastructure/auth/guards/jwt-auth.guard';
import { ApiErrorResponse } from '../../../../../shared/infrastructure/http/swagger/api-error-response.decorator';
import { UserResponse } from '../../../../users/domain/user.entity';
import { UserResponseDto } from '../../../../users/infrastructure/http/dtos/user-response.dto';
import { GetMeUseCase } from '../../../application/get-me.use-case';

@ApiTags('auth')
@ApiBearerAuth()
@Controller('auth')
@UseGuards(JwtAuthGuard)
export class MeController {
  constructor(private readonly getMe: GetMeUseCase) {}

  @Get('me')
  @ApiOperation({
    summary: 'Get the current user',
    description: 'Returns the authenticated user resolved from the token.',
  })
  @ApiOkResponse({ type: UserResponseDto })
  @ApiErrorResponse(401, 'Missing, invalid or expired token')
  execute(@User('id') userId: string): Promise<UserResponse> {
    return this.getMe.execute(userId);
  }
}
