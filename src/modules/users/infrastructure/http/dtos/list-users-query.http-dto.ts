import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { USER_SORTABLE_FIELDS } from '../../../domain/types/find-all-users-params';
import { PaginationQuery } from '../../../../../shared/infrastructure/http/dtos/pagination.http-dto';

export class ListUsersQueryHttpDto extends PaginationQuery(
  USER_SORTABLE_FIELDS,
) {
  @ApiPropertyOptional({ description: 'Search by name or email' })
  @IsOptional()
  @IsString()
  search?: string;
}
