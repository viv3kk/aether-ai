/* eslint-disable @typescript-eslint/no-explicit-any */
import { ERROR_MESSAGES, HTTP_STATUS } from '../config';
import { ApiErrorCode } from '../types';

/**
 * Custom API error class with additional properties
 */
export class ApiError extends Error {
  status?: number;
  code?: string;
  details?: any;

  constructor(message: string, status?: number, code?: string, details?: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }

  static fromResponse(response: Response, data?: any): ApiError {
    // Get the appropriate error message based on the status code
    let message = ERROR_MESSAGES.DEFAULT;
    let code = ApiErrorCode.UNKNOWN_ERROR;
    
    switch (response.status) {
      case HTTP_STATUS.BAD_REQUEST:
        message = data?.error?.message || ERROR_MESSAGES.VALIDATION;
        code = ApiErrorCode.VALIDATION_ERROR;
        break;
      case HTTP_STATUS.UNAUTHORIZED:
        message = ERROR_MESSAGES.UNAUTHORIZED;
        code = ApiErrorCode.UNAUTHORIZED;
        break;
      case HTTP_STATUS.FORBIDDEN:
        message = ERROR_MESSAGES.FORBIDDEN;
        code = ApiErrorCode.FORBIDDEN;
        break;
      case HTTP_STATUS.NOT_FOUND:
        message = ERROR_MESSAGES.NOT_FOUND;
        code = ApiErrorCode.NOT_FOUND;
        break;
      case HTTP_STATUS.INTERNAL_SERVER_ERROR:
      case HTTP_STATUS.SERVICE_UNAVAILABLE:
        message = ERROR_MESSAGES.SERVER_ERROR;
        code = ApiErrorCode.SERVER_ERROR;
        break;
      default:
        message = data?.error?.message || ERROR_MESSAGES.DEFAULT;
        code = data?.error?.code || ApiErrorCode.UNKNOWN_ERROR;
    }

    return new ApiError(
      message,
      response.status,
      code,
      data?.error?.details
    );
  }
}

/**
 * Handle API errors and transform them into a consistent format
 */
export const handleApiError = (error: any): never => {
  // If it's already an ApiError, throw it directly
  if (error instanceof ApiError) {
    throw error;
  }

  // Handle AbortError (timeout)
  if (error.name === 'AbortError') {
    throw new ApiError(ERROR_MESSAGES.TIMEOUT, undefined, ApiErrorCode.TIMEOUT);
  }

  // Handle network errors
  if (typeof window !== 'undefined' && !window.navigator.onLine) {
    throw new ApiError(ERROR_MESSAGES.NETWORK_ERROR, undefined, ApiErrorCode.NETWORK_ERROR);
  }

  // Handle fetch responses with error status codes
  if (error.response) {
    throw ApiError.fromResponse(error.response, error.data);
  }

  // For unhandled errors
  console.error('Unhandled API error:', error);
  throw new ApiError(ERROR_MESSAGES.DEFAULT, undefined, ApiErrorCode.UNKNOWN_ERROR);
}; 