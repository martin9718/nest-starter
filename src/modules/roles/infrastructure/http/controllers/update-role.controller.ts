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
import { UpdateRoleUseCase } from '../../../application/update-role.use-case';
import { RoleResponse } from '../../../domain/role.entity';
import { UpdateRoleHttpDto } from '../dtos/update-role.http-dto';
import { RoleResponseDto } from '../dtos/role-response.dto';

@ApiTags('roles')
@ApiBearerAuth()
@Controller('roles')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class UpdateRoleController {
  constructor(private readonly updateRole: UpdateRoleUseCase) {}

  @Patch(':id')
  @Permissions(PERMISSIONS.ROLES.WRITE)
  @ApiOperation({
    summary: 'Update a role',
    description: 'Updates the name, description and/or permissions of a role.',
  })
  @ApiOkResponse({ type: RoleResponseDto })
  @ApiErrorResponse(400, 'Validation failed')
  @ApiAuthErrorResponses()
  @ApiErrorResponse(404, 'Role not found')
  @ApiErrorResponse(409, 'Role name already exists')
  execute(
    @Param('id') id: string,
    @Body() dto: UpdateRoleHttpDto,
  ): Promise<RoleResponse> {
    return this.updateRole.execute({ id, ...dto });
  }
}
