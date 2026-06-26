import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { ROLE_SORTABLE_FIELDS } from '../../../domain/types/find-all-roles-params';
import { PaginationQuery } from '../../../../../shared/infrastructure/http/dtos/pagination.http-dto';

export class ListRolesQueryHttpDto extends PaginationQuery(
  ROLE_SORTABLE_FIELDS,
) {
  @ApiPropertyOptional({ description: 'Search by name' })
  @IsOptional()
  @IsString()
  search?: string;
}
