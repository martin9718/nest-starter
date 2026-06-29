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
import {
  ListUserOverridesUseCase,
  UserPermissionOverrideView,
} from '../../../application/list-user-overrides.use-case';
import { UserPermissionOverrideResponseDto } from '../dtos/user-permission-override-response.dto';

@ApiTags('access-control')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ListUserOverridesController {
  constructor(private readonly listUserOverrides: ListUserOverridesUseCase) {}

  @Get(':id/permissions')
  @Permissions(PERMISSIONS.ROLES.READ)
  @ApiOperation({
    summary: "List a user's direct permission overrides",
    description: 'Returns the per-user ALLOW/DENY overrides (not the roles).',
  })
  @ApiOkResponse({ type: UserPermissionOverrideResponseDto, isArray: true })
  @ApiAuthErrorResponses()
  @ApiErrorResponse(404, 'User not found')
  execute(@Param('id') id: string): Promise<UserPermissionOverrideView[]> {
    return this.listUserOverrides.execute(id);
  }
}
