import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayUnique,
  IsArray,
  IsIn,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import {
  PERMISSION_CODES,
  type PermissionCode,
} from '../../../../../shared/infrastructure/auth/permissions/permissions.constants';

export class CreateRoleHttpDto {
  @ApiProperty({ example: 'editor' })
  @IsString()
  @MinLength(2)
  name: string;

  @ApiPropertyOptional({ example: 'Editor de contenido' })
  @IsOptional()
  @IsString()
  displayName?: string;

  @ApiPropertyOptional({ example: 'Can manage content' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    isArray: true,
    enum: PERMISSION_CODES,
    example: ['users:read', 'users:write'],
  })
  @IsArray()
  @ArrayUnique()
  @IsIn(PERMISSION_CODES, { each: true })
  permissions: PermissionCode[];
}
