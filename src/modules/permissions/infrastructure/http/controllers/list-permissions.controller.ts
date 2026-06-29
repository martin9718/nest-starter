import { Controller, Get, UseGuards } from '@nestjs/common';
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
import { ListPermissionsUseCase } from '../../../application/list-permissions.use-case';
import { PermissionResponse } from '../../../domain/permission.entity';
import { PermissionResponseDto } from '../dtos/permission-response.dto';

@ApiTags('permissions')
@ApiBearerAuth()
@Controller('permissions')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ListPermissionsController {
  constructor(private readonly listPermissions: ListPermissionsUseCase) {}

  @Get()
  @Permissions(PERMISSIONS.ROLES.READ)
  @ApiOperation({
    summary: 'List the permission catalog',
    description:
      'Returns every permission (the seeded mirror of the in-code catalog), with display names.',
  })
  @ApiOkResponse({ type: PermissionResponseDto, isArray: true })
  @ApiAuthErrorResponses()
  execute(): Promise<PermissionResponse[]> {
    return this.listPermissions.execute();
  }
}
