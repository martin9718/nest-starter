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
import { GetEffectivePermissionsUseCase } from '../../../application/get-effective-permissions.use-case';
import { EffectivePermissionsResponseDto } from '../dtos/effective-permissions-response.dto';

@ApiTags('access-control')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class GetEffectivePermissionsController {
  constructor(
    private readonly getEffectivePermissions: GetEffectivePermissionsUseCase,
  ) {}

  @Get(':id/effective-permissions')
  @Permissions(PERMISSIONS.ROLES.READ)
  @ApiOperation({
    summary: "Get a user's effective permissions",
    description:
      'The resolved permission set: (active roles ∪ ALLOW) − DENY. The same set put in the JWT at login.',
  })
  @ApiOkResponse({ type: EffectivePermissionsResponseDto })
  @ApiAuthErrorResponses()
  @ApiErrorResponse(404, 'User not found')
  async execute(
    @Param('id') id: string,
  ): Promise<EffectivePermissionsResponseDto> {
    const permissions = await this.getEffectivePermissions.execute(id);
    return { permissions };
  }
}
