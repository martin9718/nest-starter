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
import { CreateUserUseCase } from '../../../application/create-user.use-case';
import { UserResponse } from '../../../domain/user.entity';
import { CreateUserHttpDto } from '../dtos/create-user.http-dto';
import { UserResponseDto } from '../dtos/user-response.dto';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class CreateUserController {
  constructor(private readonly createUser: CreateUserUseCase) {}

  @Post()
  @Permissions(PERMISSIONS.USERS.WRITE)
  @ApiOperation({
    summary: 'Create a user',
    description: 'Creates a user. Fails if the email is already registered.',
  })
  @ApiCreatedResponse({ type: UserResponseDto })
  @ApiErrorResponse(400, 'Validation failed')
  @ApiAuthErrorResponses()
  @ApiErrorResponse(409, 'Email already exists')
  execute(@Body() dto: CreateUserHttpDto): Promise<UserResponse> {
    return this.createUser.execute(dto);
  }
}
