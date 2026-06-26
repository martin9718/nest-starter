import { ApiPropertyOptional } from '@nestjs/swagger';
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

export class UpdateRoleHttpDto {
  @ApiPropertyOptional({ example: 'editor' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;

  @ApiPropertyOptional({ example: 'Can manage content' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ isArray: true, enum: PERMISSION_CODES })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsIn(PERMISSION_CODES, { each: true })
  permissions?: PermissionCode[];
}
