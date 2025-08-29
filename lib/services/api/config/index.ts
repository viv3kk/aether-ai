/**
 * API configuration constants and settings
 */


// Get API base URL from environment variables
const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/api';

// API configuration
export const API_CONFIG = {
  baseUrl: apiBaseUrl,
  timeout: 30000, // 30 second timeout
  debug: true, // Enable debug mode for troubleshooting
  defaultHeaders: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  // Auth configuration
  authConfig: {
    // Whether to use HttpOnly cookies for authentication
    useCookies: true,
    // Cookie name used by the backend (for debugging purposes)
    cookieName: 'authkey',
    // Cookie path
    cookiePath: '/',
    // Whether to include credentials in all requests
    includeCredentials: true,
  }
};

// HTTP status codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
};

// Common error messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  SERVER_ERROR: 'Server error. Please try again later.',
  UNAUTHORIZED: 'You are not authorized. Please login.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  NOT_FOUND: 'The requested resource was not found.',
  TIMEOUT: 'Request timed out. Please try again.',
  DEFAULT: 'Something went wrong. Please try again.',
  VALIDATION: 'Please check your inputs and try again.',
  COOKIE_ERROR: 'Authentication cookies are not being sent correctly.',
}; 