import { ApiProperty } from '@nestjs/swagger';
import { PERMISSION_CODES } from '../../../../../shared/infrastructure/auth/permissions/permissions.constants';
import { PERMISSION_EFFECTS } from '../../../domain/types/permission-effect';

export class UserPermissionOverrideResponseDto {
  @ApiProperty({ enum: PERMISSION_CODES, example: 'users:write' })
  code: string;

  @ApiProperty({ enum: PERMISSION_EFFECTS, example: 'DENY' })
  effect: string;

  @ApiProperty({ nullable: true, example: 'Temporarily revoked' })
  reason: string | null;
}
