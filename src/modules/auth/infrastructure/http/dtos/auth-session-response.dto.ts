import { ApiProperty } from '@nestjs/swagger';
import { UserResponseDto } from '../../../../users/infrastructure/http/dtos/user-response.dto';

export class AuthSessionResponseDto {
  @ApiProperty({ type: UserResponseDto })
  user: UserResponseDto;

  @ApiProperty({ description: 'JWT access token to send as a Bearer token' })
  accessToken: string;

  @ApiProperty({
    description: 'Opaque refresh token used to obtain a new access token',
  })
  refreshToken: string;
}
