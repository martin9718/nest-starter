import { ApiProperty } from '@nestjs/swagger';
import { PERMISSION_CODES } from '../../../../../shared/infrastructure/auth/permissions/permissions.constants';

export class RoleResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'editor' })
  name: string;

  @ApiProperty({ nullable: true, example: 'Editor de contenido' })
  displayName: string | null;

  @ApiProperty({ nullable: true, example: 'Can manage content' })
  description: string | null;

  @ApiProperty({ isArray: true, enum: PERMISSION_CODES })
  permissions: string[];

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
