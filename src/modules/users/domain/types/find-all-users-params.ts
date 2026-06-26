import { PaginationParams } from '../../../../shared/pagination/pagination-params';

export const USER_SORTABLE_FIELDS = ['name', 'email', 'createdAt'] as const;
export type UserSortField = (typeof USER_SORTABLE_FIELDS)[number];

export interface FindAllUsersParams extends PaginationParams<UserSortField> {
  search?: string;
}
