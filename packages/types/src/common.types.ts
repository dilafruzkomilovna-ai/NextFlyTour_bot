export type Locale = 'uz' | 'ru' | 'en';

export type Currency = 'UZS' | 'RUB' | 'USD' | 'EUR';

export type SortOrder = 'asc' | 'desc';

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: SortOrder;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  statusCode: number;
}

export interface TimestampFields {
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;
}

export type ID = string;

export interface BaseEntity extends TimestampFields {
  id: ID;
}

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};
