import { ApiProperty } from '@nestjs/swagger';
import { PERMISSION_CODES } from '../../../../../shared/infrastructure/auth/permissions/permissions.constants';

export class EffectivePermissionsResponseDto {
  @ApiProperty({ isArray: true, enum: PERMISSION_CODES })
  permissions: string[];
}
