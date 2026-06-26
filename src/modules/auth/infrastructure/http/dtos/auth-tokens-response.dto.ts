import { ApiProperty } from '@nestjs/swagger';

export class AuthTokensResponseDto {
  @ApiProperty({ description: 'JWT access token to send as a Bearer token' })
  accessToken: string;

  @ApiProperty({
    description: 'Opaque refresh token used to obtain a new access token',
  })
  refreshToken: string;
}
