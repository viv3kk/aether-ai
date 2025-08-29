/**
 * Common types for API requests and responses
 */

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    details?: any;
  };
}

export interface ApiSuccessResponse<T> {
  data: T;
}

export interface SortParams {
  field: string;
  direction: 'asc' | 'desc';
}

export interface FilterParams {
  [key: string]: string | number | boolean | null;
}

/**
 * Base options for all API requests
 */
export interface ApiRequestOptions {
  pagination?: PaginationParams;
  sort?: SortParams;
  filter?: FilterParams;
}

/**
 * File interface for attachments and uploads
 * Used across chat, templates, file uploads, and other features
 */
export interface File {
  id: string;
  name: string;
  relativePath: string;
}

/**
 * Success response interface
 * Used across all API endpoints for success responses
 */
export interface SuccessDTO {
  message?: string;
} 