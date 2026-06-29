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
import { SetPermissionOverrideUseCase } from '../../../application/set-permission-override.use-case';
import { SetPermissionOverrideHttpDto } from '../dtos/set-permission-override.http-dto';

@ApiTags('access-control')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class SetPermissionOverrideController {
  constructor(
    private readonly setPermissionOverride: SetPermissionOverrideUseCase,
  ) {}

  @Post(':id/permissions')
  @HttpCode(204)
  @Permissions(PERMISSIONS.ROLES.WRITE)
  @ApiOperation({
    summary: 'Grant or deny a permission directly to a user',
    description:
      'Upserts a per-user override (ALLOW/DENY) on top of the roles. DENY wins.',
  })
  @ApiNoContentResponse()
  @ApiErrorResponse(400, 'Validation failed')
  @ApiAuthErrorResponses()
  @ApiErrorResponse(404, 'User or permission not found')
  execute(
    @Param('id') id: string,
    @Body() dto: SetPermissionOverrideHttpDto,
  ): Promise<void> {
    return this.setPermissionOverride.execute({
      userId: id,
      code: dto.code,
      effect: dto.effect,
      reason: dto.reason,
    });
  }
}
