import {
  Body,
  Controller,
  HttpCode,
  Param,
  Post,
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
import { AssignRoleUseCase } from '../../../application/assign-role.use-case';
import { AssignRoleHttpDto } from '../dtos/assign-role.http-dto';

@ApiTags('access-control')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AssignRoleController {
  constructor(private readonly assignRole: AssignRoleUseCase) {}

  @Post(':id/roles')
  @HttpCode(204)
  @Permissions(PERMISSIONS.ROLES.WRITE)
  @ApiOperation({
    summary: 'Assign a role to a user',
    description: 'Adds a role to the user (idempotent).',
  })
  @ApiNoContentResponse()
  @ApiErrorResponse(400, 'Validation failed')
  @ApiAuthErrorResponses()
  @ApiErrorResponse(403, 'Role is protected')
  @ApiErrorResponse(404, 'User or role not found')
  execute(
    @Param('id') id: string,
    @Body() dto: AssignRoleHttpDto,
  ): Promise<void> {
    return this.assignRole.execute(id, dto.roleId);
  }
}
