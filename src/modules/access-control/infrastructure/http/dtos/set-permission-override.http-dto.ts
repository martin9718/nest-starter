import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';
import {
  PERMISSION_CODES,
  type PermissionCode,
} from '../../../../../shared/infrastructure/auth/permissions/permissions.constants';
import {
  PERMISSION_EFFECTS,
  type PermissionEffect,
} from '../../../domain/types/permission-effect';

export class SetPermissionOverrideHttpDto {
  @ApiProperty({ enum: PERMISSION_CODES, example: 'users:write' })
  @IsIn(PERMISSION_CODES)
  code: PermissionCode;

  @ApiProperty({ enum: PERMISSION_EFFECTS, example: 'DENY' })
  @IsIn(PERMISSION_EFFECTS)
  effect: PermissionEffect;

  @ApiPropertyOptional({ example: 'Temporarily revoked while under review' })
  @IsOptional()
  @IsString()
  reason?: string;
}
