import httpClient from './apiClient';
import { RequestOptions } from '../types';

/**
 * Type-safe endpoint factory that generates strongly-typed API endpoints
 * Reduces boilerplate and ensures consistent error handling and typing
 */
export const createEndpoint = <TRequest, TResponse>(
  path: string,
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
) => {
  // For GET and DELETE requests (no request body)
  if (method === 'GET' || method === 'DELETE') {
    return (options?: RequestOptions) => {
      // FIX: TODO: If options contains an 'id' property or other path params, ensure they're part of params
      if (options && 'id' in options && !options.params) {
        options.params = { id: String(options.id) };
      } else if (options && 'id' in options && options.params) {
        options.params.id = String(options.id);
      }
      
      return httpClient[method.toLowerCase() as 'get' | 'delete']<TResponse>(path, options);
    };
  }
  
  // For POST, PUT, PATCH requests (with request body)
  return (data: TRequest, options?: RequestOptions) => {
    // If data contains an 'id' property that should be used for path params, handle it
    if (data && typeof data === 'object' && 'id' in data && options) {
      if (!options.params) {
        options.params = { id: String((data as any).id) }; // eslint-disable-line @typescript-eslint/no-explicit-any
      } else {
        options.params.id = String((data as any).id); // eslint-disable-line @typescript-eslint/no-explicit-any
      }
    }
    
    return httpClient[method.toLowerCase() as 'post' | 'put' | 'patch']<TResponse>(path, data, options);
  };
};

/**
 * Domain service factory that creates a group of related endpoints
 * Provides a clean pattern for organizing API endpoints by domain
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
export const createApiService = <T extends Record<string, any>>(
  basePath: string, 
  endpoints: (factory: typeof createEndpoint, path: string) => T
): T => {
  return endpoints(createEndpoint, basePath);
};
