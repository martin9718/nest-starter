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
import { RoleResponseDto } from '../../../../roles/infrastructure/http/dtos/role-response.dto';
import { RoleResponse } from '../../../../roles/domain/role.entity';
import { ListUserRolesUseCase } from '../../../application/list-user-roles.use-case';

@ApiTags('access-control')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ListUserRolesController {
  constructor(private readonly listUserRoles: ListUserRolesUseCase) {}

  @Get(':id/roles')
  @Permissions(PERMISSIONS.ROLES.READ)
  @ApiOperation({
    summary: "List a user's roles",
    description: 'Returns the roles currently assigned to the user.',
  })
  @ApiOkResponse({ type: RoleResponseDto, isArray: true })
  @ApiAuthErrorResponses()
  @ApiErrorResponse(404, 'User not found')
  execute(@Param('id') id: string): Promise<RoleResponse[]> {
    return this.listUserRoles.execute(id);
  }
}
