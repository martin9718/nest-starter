export enum SortOrder {
  ASC = 'ASC',
  DESC = 'DESC',
}

export interface PaginationParams<TSort extends string = string> {
  page: number;
  limit: number;
  paginate?: boolean;
  sortBy?: TSort;
  sortOrder?: SortOrder;
}
