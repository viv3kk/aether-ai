import { API_CONFIG } from '../config';
import { RequestOptions } from '../types';

// Store accessor variable for the auth token - will be set by the auth store
let accessTokenGetter: () => string | null = () => null;

/**
 * Register the function to get the auth token from Zustand store
 * This keeps our API layer decoupled from Zustand
 */
export const registerAuthTokenGetter = (getter: () => string | null) => {
  accessTokenGetter = getter;
};

/**
 * Gets the current auth token from the registered getter
 * With a fallback to localStorage for early requests
 * 
 * Note: With HttpOnly cookies enabled, this token is used as a fallback only
 * when cookies are not available or for requests that don't support cookies
 */
const getAuthToken = (): string | null => {
  // First try using the registered getter
  const token = accessTokenGetter();
  if (token) return token;
  
  // Fallback: Try getting directly from localStorage for very early requests
  // when the auth connector hasn't initialized yet
  if (typeof window !== 'undefined') {
    try {
      const persistedState = localStorage.getItem('ht-web-storage');
      if (persistedState) {
        const parsedState = JSON.parse(persistedState);
        const storageToken = parsedState?.state?.authKey || null;
        if (storageToken) {
          console.log('Using fallback auth token directly from localStorage in request interceptor');
          return storageToken;
        }
      }
    } catch (error) {
      console.error('Error in fallback token getter:', error);
    }
  }
  
  return null;
};

/**
 * Apply interceptors to the request before it's sent
 * This adds auth headers, logging, and other request modifications
 */
export const applyRequestInterceptors = (
  endpoint: string,
  options: RequestOptions
): RequestInit => {
  // Build headers object carefully
  const headers: Record<string, string> = {};
  
  // Only apply Content-Type if not skipping it
  if (!options.skipContentType) {
    headers['Content-Type'] = 'application/json';
  }
  
  // Always apply Accept header
  headers['Accept'] = 'application/json';
  
  // Add any custom headers from options
  if (options.headers) {
    Object.entries(options.headers).forEach(([key, value]) => {
      if (typeof value === 'string') {
        headers[key] = value;
      }
    });
  }
  
  // Start with default options
  const enhancedOptions: RequestInit = {
    ...options,
    headers,
    // Add credentials: 'include' to allow cookies to be sent with cross-origin requests
    // This is CRITICAL for HttpOnly cookie authentication
    credentials: 'include', 
  };

  // Handle URL params if provided
  if (options.params && Object.keys(options.params).length > 0) {
    // Do not include params in the final options since it's not part of RequestInit
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (enhancedOptions as any).params;
  }

  // Add auth header if not skipped and token exists
  // Note: With HttpOnly cookies, this serves as a fallback
  if (!options.skipAuth) {
    const token = getAuthToken();
    if (token) {
      enhancedOptions.headers = {
        ...enhancedOptions.headers,
        // Authorization: `Bearer ${token}`,
      };
      console.log('Added Authorization token as fallback');
    } else {
      console.log('No auth token available, using cookies for auth if available');
    }
  } else {
    console.log('Auth skipped for request:', endpoint);
  }

  // Log request in debug mode
  if (API_CONFIG.debug) {
    console.log(`🚀 API Request: ${options.method || 'GET'} ${endpoint}`, {
      headers: enhancedOptions.headers,
      params: options.params,
      body: options.body ? '...' : undefined,
      credentials: enhancedOptions.credentials,
    });
    
    // Log cookie information for debugging
    if (typeof document !== 'undefined') {
      console.log(`Document cookies available: ${document.cookie ? 'Yes' : 'No'}`);
    }
  }

  return enhancedOptions;
}; 