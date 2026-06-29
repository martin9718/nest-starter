import {
  Controller,
  FileTypeValidator,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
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
import { UpdateUserAvatarUseCase } from '../../../application/update-user-avatar.use-case';
import { UserResponse } from '../../../domain/user.entity';
import { UserResponseDto } from '../dtos/user-response.dto';

const MAX_AVATAR_SIZE = 5 * 1024 * 1024;

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class UpdateUserAvatarController {
  constructor(private readonly updateUserAvatar: UpdateUserAvatarUseCase) {}

  @Post(':id/avatar')
  @Permissions(PERMISSIONS.USERS.WRITE)
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: "Update a user's avatar",
    description: 'Uploads an avatar image (jpeg, png or webp, max 5MB).',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiOkResponse({ type: UserResponseDto })
  @ApiErrorResponse(400, 'Invalid file')
  @ApiAuthErrorResponses()
  @ApiErrorResponse(404, 'User not found')
  execute(
    @Param('id') id: string,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: MAX_AVATAR_SIZE }),
          new FileTypeValidator({ fileType: /^image\/(jpeg|png|webp)$/ }),
        ],
      }),
    )
    file: Express.Multer.File,
  ): Promise<UserResponse> {
    return this.updateUserAvatar.execute({
      id,
      buffer: file.buffer,
      contentType: file.mimetype,
    });
  }
}
