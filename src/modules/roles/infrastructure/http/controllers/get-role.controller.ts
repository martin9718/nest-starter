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
import { GetRoleUseCase } from '../../../application/get-role.use-case';
import { RoleResponse } from '../../../domain/role.entity';
import { RoleResponseDto } from '../dtos/role-response.dto';

@ApiTags('roles')
@ApiBearerAuth()
@Controller('roles')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class GetRoleController {
  constructor(private readonly getRole: GetRoleUseCase) {}

  @Get(':id')
  @Permissions(PERMISSIONS.ROLES.READ)
  @ApiOperation({
    summary: 'Get a role by id',
    description: 'Returns a single role by its id.',
  })
  @ApiOkResponse({ type: RoleResponseDto })
  @ApiAuthErrorResponses()
  @ApiErrorResponse(404, 'Role not found')
  execute(@Param('id') id: string): Promise<RoleResponse> {
    return this.getRole.execute(id);
  }
}
