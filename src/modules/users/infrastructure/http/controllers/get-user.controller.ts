import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Permissions } from '../../../../../shared/infrastructure/auth/decorators/permissions.decorator';
import { JwtAuthGuard } from '../../../../../shared/infrastructure/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../../../shared/infrastructure/auth/guards/permissions.guard';
import { PERMISSIONS } from '../../../../../shared/infrastructure/auth/permissions/permissions.constants';
import { ApiAuthErrorResponses } from '../../../../../shared/infrastructure/http/swagger/api-auth-error-responses.decorator';
import { ApiErrorResponse } from '../../../../../shared/infrastructure/http/swagger/api-error-response.decorator';
import { GetUserUseCase } from '../../../application/get-user.use-case';
import { UserResponse } from '../../../domain/user.entity';
import { UserResponseDto } from '../dtos/user-response.dto';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class GetUserController {
  constructor(private readonly getUser: GetUserUseCase) {}

  @Get(':id')
  @Permissions(PERMISSIONS.USERS.READ)
  @ApiOperation({
    summary: 'Get a user by id',
    description: 'Returns a single user by its id.',
  })
  @ApiOkResponse({ type: UserResponseDto })
  @ApiAuthErrorResponses()
  @ApiErrorResponse(404, 'User not found')
  execute(@Param('id') id: string): Promise<UserResponse> {
    return this.getUser.execute(id);
  }
}
