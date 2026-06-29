import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../../../../shared/infrastructure/auth/enums/user-role.enum';

export class UserResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'jane@example.com' })
  email: string;

  @ApiProperty({ example: 'Jane Doe' })
  name: string;

  @ApiProperty({ enum: UserRole })
  role: UserRole;

  @ApiProperty({ format: 'uuid', nullable: true })
  roleId: string | null;

  @ApiProperty({
    nullable: true,
    example: 'http://localhost:3000/storage/avatars/abc.jpg',
  })
  avatarUrl: string | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
