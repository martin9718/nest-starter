import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class AssignRoleHttpDto {
  @ApiProperty({ format: 'uuid', description: 'Id of the role to assign' })
  @IsUUID()
  roleId: string;
}
