import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Paginated } from '../../../../../shared/pagination/paginated';
import { Permissions } from '../../../../../shared/infrastructure/auth/decorators/permissions.decorator';
import { JwtAuthGuard } from '../../../../../shared/infrastructure/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../../../shared/infrastructure/auth/guards/permissions.guard';
import { PERMISSIONS } from '../../../../../shared/infrastructure/auth/permissions/permissions.constants';
import { ApiAuthErrorResponses } from '../../../../../shared/infrastructure/http/swagger/api-auth-error-responses.decorator';
import { ApiPaginatedResponse } from '../../../../../shared/infrastructure/http/swagger/api-paginated-response.decorator';
import { ListRolesUseCase } from '../../../application/list-roles.use-case';
import { RoleResponse } from '../../../domain/role.entity';
import { ListRolesQueryHttpDto } from '../dtos/list-roles-query.http-dto';
import { RoleResponseDto } from '../dtos/role-response.dto';

@ApiTags('roles')
@ApiBearerAuth()
@Controller('roles')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ListRolesController {
  constructor(private readonly listRoles: ListRolesUseCase) {}

  @Get()
  @Permissions(PERMISSIONS.ROLES.READ)
  @ApiOperation({
    summary: 'List roles',
    description: 'Returns a paginated list of roles, optionally filtered.',
  })
  @ApiPaginatedResponse(RoleResponseDto, 'Paginated list of roles')
  @ApiAuthErrorResponses()
  execute(
    @Query() query: ListRolesQueryHttpDto,
  ): Promise<Paginated<RoleResponse>> {
    return this.listRoles.execute(query);
  }
}
