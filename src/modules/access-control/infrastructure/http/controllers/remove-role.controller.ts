import { Controller, Delete, HttpCode, Param, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiNoContentResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Permissions } from '../../../../../shared/infrastructure/auth/decorators/permissions.decorator';
import { JwtAuthGuard } from '../../../../../shared/infrastructure/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../../../shared/infrastructure/auth/guards/permissions.guard';
import { PERMISSIONS } from '../../../../../shared/infrastructure/auth/permissions/permissions.constants';
import { ApiAuthErrorResponses } from '../../../../../shared/infrastructure/http/swagger/api-auth-error-responses.decorator';
import { ApiErrorResponse } from '../../../../../shared/infrastructure/http/swagger/api-error-response.decorator';
import { RemoveRoleUseCase } from '../../../application/remove-role.use-case';

@ApiTags('access-control')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class RemoveRoleController {
  constructor(private readonly removeRole: RemoveRoleUseCase) {}

  @Delete(':id/roles/:roleId')
  @HttpCode(204)
  @Permissions(PERMISSIONS.ROLES.WRITE)
  @ApiOperation({
    summary: 'Remove a role from a user',
    description: 'Removes a role from the user (idempotent).',
  })
  @ApiNoContentResponse()
  @ApiAuthErrorResponses()
  @ApiErrorResponse(403, 'Role is protected')
  @ApiErrorResponse(404, 'User not found')
  execute(
    @Param('id') id: string,
    @Param('roleId') roleId: string,
  ): Promise<void> {
    return this.removeRole.execute(id, roleId);
  }
}
