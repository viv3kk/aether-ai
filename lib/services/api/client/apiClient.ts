/* eslint-disable @typescript-eslint/no-explicit-any */
import { API_CONFIG } from '../config';
import { 
  applyRequestInterceptors, 
  processApiResponse, 
  handleApiError,
} from '../interceptors';
import { RequestOptions } from '../types';

/**
 * Replace path parameters in URL template
 * Converts /path/{param}/resource to /path/value/resource
 */
const replacePathParams = (url: string, params?: Record<string, string | number>): string => {
  if (!params) return url;
  
  // Find all {param} patterns in the URL
  return url.replace(/{([^{}]+)}/g, (match, param) => {
    // If param exists in params object, replace with its value
    if (params[param] !== undefined && params[param] !== null) {
      const value = params[param];
      // Remove the used param so it's not added as a query parameter later
      delete params[param];
      return String(value);
    }
    // If no matching param found, leave the template as is
    return match;
  });
};

/**
 * Construct URL with query parameters
 */
const constructUrl = (baseUrl: string, endpoint: string, params?: Record<string, string | number>): string => {
  // Clone params to avoid modifying the original object
  const paramsCopy = params ? { ...params } : undefined;
  
  // Ensure proper path separator between baseUrl and endpoint
  const separator = (baseUrl.endsWith('/') || endpoint.startsWith('/')) ? '' : '/';
  
  // First replace path parameters
  let url = `${baseUrl}${separator}${replacePathParams(endpoint, paramsCopy)}`;
  
  // Add remaining params as query parameters
  if (paramsCopy && Object.keys(paramsCopy).length > 0) {
    const queryParams = new URLSearchParams();
    
    for (const [key, value] of Object.entries(paramsCopy)) {
      if (value !== undefined && value !== null) {
        queryParams.append(key, String(value));
      }
    }
    
    // Add ? or & depending on whether the URL already has query params
    const separator = url.includes('?') ? '&' : '?';
    url = `${url}${separator}${queryParams.toString()}`;
  }
  
  if (API_CONFIG.debug) {
    console.log(`[API Client] Constructed URL: ${url}`);
    console.log(`[API Client] Parameters:`, params);
  }
  
  return url;
};

/**
 * Core API client for making HTTP requests
 * This handles request/response interceptors, error handling, and timeout management
 */
export const apiClient = async <T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> => {
  try {
    // Extract params from options to construct URL
    const { params, ...requestOptions } = options;
    
    // Calculate the full URL with query parameters
    const url = constructUrl(API_CONFIG.baseUrl, endpoint, params);
    
    // Apply request interceptors
    const interceptedOptions = applyRequestInterceptors(endpoint, requestOptions);
    
    // Create abort controller for timeout
    const controller = new AbortController();
    const { signal } = controller;
    
    // Set up timeout if specified
    const timeout = options.timeout || API_CONFIG.timeout;
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    
    // Make the request with timeout
    const response = await fetch(url, {
      ...interceptedOptions,
      // Ensure cookies are sent with every request - this is critical for HttpOnly cookie auth
      credentials: 'include',
      signal,
    });
    
    // Clear timeout
    clearTimeout(timeoutId);
    
    // Log cookie presence for debugging
    if (API_CONFIG.debug) {
      console.log(`Cookie headers received: ${response.headers.has('set-cookie') ? 'Yes' : 'No'}`);
      console.log(`Request included credentials: ${interceptedOptions.credentials || 'none'}`);
    }
    
    // Process the response through interceptors
    const processedResponse = await processApiResponse(endpoint, response);
    
    // Parse the response as JSON
    const data = await processedResponse.json();
    
    return data as T;
  } catch (error) {
    return handleApiError(error);
  }
};

/**
 * HTTP method wrappers around the core apiClient
 */
export const httpClient = {
  /**
   * Make a GET request
   */
  get: <T>(endpoint: string, options?: RequestOptions) =>
    apiClient<T>(endpoint, { ...options, method: 'GET' }),

  /**
   * Make a POST request with JSON body
   */
  post: <T>(endpoint: string, data?: any, options?: RequestOptions) =>
    apiClient<T>(endpoint, {
      ...options,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    }),

  /**
   * Make a PUT request with JSON body
   */
  put: <T>(endpoint: string, data?: any, options?: RequestOptions) =>
    apiClient<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    }),

  /**
   * Make a PATCH request with JSON body
   */
  patch: <T>(endpoint: string, data?: any, options?: RequestOptions) =>
    apiClient<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    }),

  /**
   * Make a DELETE request
   */
  delete: <T>(endpoint: string, options?: RequestOptions) =>
    apiClient<T>(endpoint, { ...options, method: 'DELETE' }),
    
  /**
   * Special method for multipart/form-data uploads
   * Completely avoids sending any Content-Type header, letting the browser set it properly
   */
  upload: <T>(endpoint: string, formData: FormData, options?: RequestOptions) => {
    try {
      // Clone options to avoid mutating the original
      const uploadOptions: RequestOptions = { ...(options || {}) };
      
      // Set the skipContentType flag to avoid application/json content-type
      uploadOptions.skipContentType = true;
      
      // Create a Headers object to have proper delete method
      const headerObj = new Headers();
      
      // Copy existing headers except Content-Type
      if (uploadOptions.headers) {
        Object.entries(uploadOptions.headers).forEach(([key, value]) => {
          if (key.toLowerCase() !== 'content-type' && typeof value === 'string') {
            headerObj.append(key, value);
          }
        });
      }
      
      // Add standard headers if not already present
      if (!headerObj.has('Accept')) {
        headerObj.append('Accept', 'application/json');
      }
      
      // Convert Headers back to plain object for fetch
      const headersObj: Record<string, string> = {};
      headerObj.forEach((value, key) => {
        headersObj[key] = value;
      });
      
      console.log('Upload headers:', headersObj);
      
      const requestOptions: RequestOptions = {
        ...uploadOptions,
        method: 'POST',
        body: formData,
        headers: headersObj
      };
      
      console.log('Upload request:', {
        url: `${API_CONFIG.baseUrl}${endpoint}`,
        method: 'POST',
        headers: headersObj
      });
      
      // No need to delete Content-Type since we never added it
      
      return apiClient<T>(endpoint, requestOptions);
    } catch (error) {
      console.error('Error in upload method:', error);
      throw error;
    }
  },
};

export default httpClient; 