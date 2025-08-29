/**
 * Common types for the API layer
 */

/**
 * Extended options for API requests
 */
export interface RequestOptions extends RequestInit {
  /** Skip adding auth headers */
  skipAuth?: boolean;
  
  /** Skip adding Content-Type header */
  skipContentType?: boolean;
  
  /** Request timeout in milliseconds */
  timeout?: number;
  
  /** Query parameters to add to the URL */
  params?: Record<string, string | number>;
}

/**
 * Standard API response structure
 */
export interface ApiResponse<T> {
  data?: T;
  error?: {
    code: string;
    message: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    details?: any;
  };
}

/**
 * API error codes
 */
export enum ApiErrorCode {
  NETWORK_ERROR = 'network_error',
  TIMEOUT = 'request_timeout',
  UNAUTHORIZED = 'unauthorized',
  FORBIDDEN = 'forbidden',
  NOT_FOUND = 'not_found',
  VALIDATION_ERROR = 'validation_error',
  SERVER_ERROR = 'server_error',
  UNKNOWN_ERROR = 'unknown_error'
} 