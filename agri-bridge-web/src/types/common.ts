export interface ApiError {
  message: string | string[];
  statusCode?: number;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export type DecimalValue = string | number;

export type Nullable<T> = T | null;
