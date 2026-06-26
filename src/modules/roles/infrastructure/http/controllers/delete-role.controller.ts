import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  UseGuards,
} from '@nestjs/common';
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
import { DeleteRoleUseCase } from '../../../application/delete-role.use-case';

@ApiTags('roles')
@ApiBearerAuth()
@Controller('roles')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class DeleteRoleController {
  constructor(private readonly deleteRole: DeleteRoleUseCase) {}

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Permissions(PERMISSIONS.ROLES.WRITE)
  @ApiOperation({
    summary: 'Delete a role',
    description: 'Permanently deletes a role by its id.',
  })
  @ApiNoContentResponse({ description: 'Role deleted' })
  @ApiAuthErrorResponses()
  @ApiErrorResponse(404, 'Role not found')
  execute(@Param('id') id: string): Promise<void> {
    return this.deleteRole.execute(id);
  }
}
