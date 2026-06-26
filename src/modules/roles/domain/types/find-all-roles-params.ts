import { PaginationParams } from '../../../../shared/pagination/pagination-params';

export const ROLE_SORTABLE_FIELDS = ['name', 'createdAt'] as const;
export type RoleSortField = (typeof ROLE_SORTABLE_FIELDS)[number];

export interface FindAllRolesParams extends PaginationParams<RoleSortField> {
  search?: string;
}
