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
import type { PermissionCode } from '../../../../../shared/infrastructure/auth/permissions/permissions.constants';
import { ApiAuthErrorResponses } from '../../../../../shared/infrastructure/http/swagger/api-auth-error-responses.decorator';
import { ApiErrorResponse } from '../../../../../shared/infrastructure/http/swagger/api-error-response.decorator';
import { RemovePermissionOverrideUseCase } from '../../../application/remove-permission-override.use-case';

@ApiTags('access-control')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class RemovePermissionOverrideController {
  constructor(
    private readonly removePermissionOverride: RemovePermissionOverrideUseCase,
  ) {}

  @Delete(':id/permissions/:code')
  @HttpCode(204)
  @Permissions(PERMISSIONS.ROLES.WRITE)
  @ApiOperation({
    summary: 'Remove a direct permission override from a user',
    description:
      'Deletes the ALLOW/DENY override for the given permission code.',
  })
  @ApiNoContentResponse()
  @ApiAuthErrorResponses()
  @ApiErrorResponse(404, 'User or permission not found')
  execute(@Param('id') id: string, @Param('code') code: string): Promise<void> {
    return this.removePermissionOverride.execute(id, code as PermissionCode);
  }
}
