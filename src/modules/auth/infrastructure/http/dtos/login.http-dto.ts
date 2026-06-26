import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginHttpDto {
  @ApiProperty({ example: 'admin@nest-starter.dev' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'admin1234' })
  @IsString()
  @IsNotEmpty()
  password: string;
}
