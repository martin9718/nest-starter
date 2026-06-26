import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Permissions } from '../../../../../shared/infrastructure/auth/decorators/permissions.decorator';
import { JwtAuthGuard } from '../../../../../shared/infrastructure/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../../../shared/infrastructure/auth/guards/permissions.guard';
import { PERMISSIONS } from '../../../../../shared/infrastructure/auth/permissions/permissions.constants';
import { ApiAuthErrorResponses } from '../../../../../shared/infrastructure/http/swagger/api-auth-error-responses.decorator';
import { ApiErrorResponse } from '../../../../../shared/infrastructure/http/swagger/api-error-response.decorator';
import { CreateRoleUseCase } from '../../../application/create-role.use-case';
import { RoleResponse } from '../../../domain/role.entity';
import { CreateRoleHttpDto } from '../dtos/create-role.http-dto';
import { RoleResponseDto } from '../dtos/role-response.dto';

@ApiTags('roles')
@ApiBearerAuth()
@Controller('roles')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class CreateRoleController {
  constructor(private readonly createRole: CreateRoleUseCase) {}

  @Post()
  @Permissions(PERMISSIONS.ROLES.WRITE)
  @ApiOperation({
    summary: 'Create a role',
    description: 'Creates a role with a set of permission codes.',
  })
  @ApiCreatedResponse({ type: RoleResponseDto })
  @ApiErrorResponse(400, 'Validation failed')
  @ApiAuthErrorResponses()
  @ApiErrorResponse(409, 'Role name already exists')
  execute(@Body() dto: CreateRoleHttpDto): Promise<RoleResponse> {
    return this.createRole.execute(dto);
  }
}
