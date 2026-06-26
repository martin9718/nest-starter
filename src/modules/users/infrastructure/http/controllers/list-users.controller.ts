import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Paginated } from '../../../../../shared/pagination/paginated';
import { Permissions } from '../../../../../shared/infrastructure/auth/decorators/permissions.decorator';
import { JwtAuthGuard } from '../../../../../shared/infrastructure/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../../../shared/infrastructure/auth/guards/permissions.guard';
import { PERMISSIONS } from '../../../../../shared/infrastructure/auth/permissions/permissions.constants';
import { ApiAuthErrorResponses } from '../../../../../shared/infrastructure/http/swagger/api-auth-error-responses.decorator';
import { ApiPaginatedResponse } from '../../../../../shared/infrastructure/http/swagger/api-paginated-response.decorator';
import { ListUsersUseCase } from '../../../application/list-users.use-case';
import { UserResponse } from '../../../domain/user.entity';
import { ListUsersQueryHttpDto } from '../dtos/list-users-query.http-dto';
import { UserResponseDto } from '../dtos/user-response.dto';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ListUsersController {
  constructor(private readonly listUsers: ListUsersUseCase) {}

  @Get()
  @Permissions(PERMISSIONS.USERS.READ)
  @ApiOperation({
    summary: 'List users',
    description: 'Returns a paginated list of users, optionally filtered.',
  })
  @ApiPaginatedResponse(UserResponseDto, 'Paginated list of users')
  @ApiAuthErrorResponses()
  execute(
    @Query() query: ListUsersQueryHttpDto,
  ): Promise<Paginated<UserResponse>> {
    return this.listUsers.execute(query);
  }
}
