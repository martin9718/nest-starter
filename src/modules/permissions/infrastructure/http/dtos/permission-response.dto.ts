import { ApiProperty } from '@nestjs/swagger';
import { PERMISSION_CODES } from '../../../../../shared/infrastructure/auth/permissions/permissions.constants';

export class PermissionResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ enum: PERMISSION_CODES, example: 'users:write' })
  code: string;

  @ApiProperty({ nullable: true, example: 'Gestionar usuarios' })
  displayName: string | null;

  @ApiProperty({ nullable: true })
  description: string | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
