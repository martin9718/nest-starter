import { Type } from '@nestjs/common';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type as TransformType } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  Max,
  Min,
} from 'class-validator';
import { SortOrder } from '../../../pagination/pagination-params';

export interface PaginationQueryFields<TSort extends string = string> {
  page: number;
  limit: number;
  paginate: boolean;
  sortBy?: TSort;
  sortOrder?: SortOrder;
}

/**
 * Builds a base query DTO with pagination + sorting. Pass the columns a module
 * allows sorting by; only those are accepted (validated and documented).
 */
export function PaginationQuery<const TFields extends readonly string[]>(
  sortableFields: TFields,
): Type<PaginationQueryFields<TFields[number]>> {
  class PaginationQueryDto {
    @ApiPropertyOptional({ minimum: 1, default: 1 })
    @IsOptional()
    @TransformType(() => Number)
    @IsInt()
    @Min(1)
    page: number = 1;

    @ApiPropertyOptional({ minimum: 1, maximum: 100, default: 20 })
    @IsOptional()
    @TransformType(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit: number = 20;

    @ApiPropertyOptional({
      description: 'Set to false to return all items without pagination',
      default: true,
    })
    @IsOptional()
    @Transform(({ value }) => value === true || value === 'true')
    @IsBoolean()
    paginate: boolean = true;

    @ApiPropertyOptional({
      description: 'Field to sort by',
      enum: sortableFields.length ? [...sortableFields] : undefined,
    })
    @IsOptional()
    @IsIn([...sortableFields])
    sortBy?: TFields[number];

    @ApiPropertyOptional({ enum: SortOrder, default: SortOrder.DESC })
    @IsOptional()
    @IsEnum(SortOrder)
    sortOrder?: SortOrder = SortOrder.DESC;
  }

  return PaginationQueryDto;
}
