import { Body, Controller, Param, Patch, UseGuards } from '@nestjs/common';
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
import { UpdateUserUseCase } from '../../../application/update-user.use-case';
import { UserResponse } from '../../../domain/user.entity';
import { UpdateUserHttpDto } from '../dtos/update-user.http-dto';
import { UserResponseDto } from '../dtos/user-response.dto';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class UpdateUserController {
  constructor(private readonly updateUser: UpdateUserUseCase) {}

  @Patch(':id')
  @Permissions(PERMISSIONS.USERS.WRITE)
  @ApiOperation({
    summary: 'Update a user',
    description: 'Updates the name and/or role of an existing user.',
  })
  @ApiOkResponse({ type: UserResponseDto })
  @ApiErrorResponse(400, 'Validation failed')
  @ApiAuthErrorResponses()
  @ApiErrorResponse(404, 'User not found')
  execute(
    @Param('id') id: string,
    @Body() dto: UpdateUserHttpDto,
  ): Promise<UserResponse> {
    return this.updateUser.execute({ id, ...dto });
  }
}
