# API Implementation Guidelines

This document outlines the standardized process for adding new API endpoints to the consumer-website project following our service layer architecture.

## Overview

Our API architecture follows a three-layer pattern:
1. **Models**: TypeScript interfaces for requests/responses
2. **Endpoints**: Type-safe API endpoint definitions using our factory pattern
3. **Services**: Business logic layer that wraps endpoints
4. **Hooks**: React Query hooks for component consumption

## File Structure

```
lib/services/api/
├── models/
│   ├── [feature].models.ts     # TypeScript interfaces
│   └── index.ts                # Export all models
├── endpoints/
│   ├── [feature].endpoints.ts  # API endpoint definitions
│   └── index.ts                # Export all endpoints
├── services/
│   └── [feature].service.ts    # Business logic layer
└── client/
    └── endpointFactory.ts      # Factory for creating endpoints
```

## Step 1: Define Models

Create or update `lib/services/api/models/[feature].models.ts`:

```typescript
/**
 * Request interface for [Feature] operations
 */
export interface [Feature]Request {
  field1: string
  field2: number
  // Add validation comments if needed
}

/**
 * Response interface for [Feature] operations
 */
export interface [Feature]Response {
  id: string
  field1: string
  field2: number
  createdAt: string
  updatedAt: string
}

/**
 * Additional supporting interfaces
 */
export interface [Feature]FilterParams {
  status?: string
  dateRange?: string
  // Additional filter fields
}
```

**Best Practices for Models:**
- Use descriptive interface names with clear purpose
- Include JSDoc comments for complex fields
- Group related interfaces together
- Use union types for enums (`'active' | 'inactive'`)
- Follow existing naming conventions

## Step 2: Create Endpoints

Create or update `lib/services/api/endpoints/[feature].endpoints.ts`:

```typescript
import { createApiService } from '../client/endpointFactory'
import { 
  [Feature]Request,
  [Feature]Response,
  [Feature]FilterParams
} from '../models/[feature].models'
import { RequestOptions } from '../types'

/**
 * [Feature] API endpoints
 */
export const [feature]Endpoints = createApiService('/[basePath]', (endpoint, path) => ({
  /**
   * Get [feature] list with filtering
   * @param options Request options with query parameters
   * @returns List of [feature] items
   */
  get[Feature]List: endpoint<RequestOptions, [Feature]Response[]>(
    `${path}[resource]`,
    'GET'
  ),

  /**
   * Get [feature] by ID
   * @param options Request options with ID parameter
   * @returns Single [feature] item
   */
  get[Feature]ById: endpoint<RequestOptions, [Feature]Response>(
    `${path}[resource]/{id}`,
    'GET'
  ),

  /**
   * Create new [feature]
   * @param data [Feature] creation data
   * @returns Created [feature] item
   */
  create[Feature]: endpoint<[Feature]Request, [Feature]Response>(
    `${path}[resource]`,
    'POST'
  ),

  /**
   * Update [feature]
   * @param data [Feature] update data
   * @returns Updated [feature] item
   */
  update[Feature]: endpoint<[Feature]Request, [Feature]Response>(
    `${path}[resource]/{id}`,
    'PUT'
  ),

  /**
   * Delete [feature]
   * @param options Request options with ID parameter
   * @returns Deleted [feature] item
   */
  delete[Feature]: endpoint<RequestOptions, [Feature]Response>(
    `${path}[resource]/{id}`,
    'DELETE'
  ),
}))
```

**Best Practices for Endpoints:**
- Use consistent naming conventions (get, create, update, delete)
- Include comprehensive JSDoc comments
- Follow REST conventions for HTTP methods
- Use proper TypeScript generics `<TRequest, TResponse>`
- Handle path parameters in curly braces `{id}`

## Step 3: Create Services

Create or update `lib/services/api/services/[feature].service.ts`:

```typescript
import { [feature]Endpoints } from '../endpoints/[feature].endpoints'
import { 
  [Feature]Request,
  [Feature]Response,
  [Feature]FilterParams
} from '../models/[feature].models'
import { RequestOptions } from '../types'

/**
 * Service for [feature]-related operations
 */
export const [feature]Service = {
  /**
   * Get [feature] list with optional filtering
   * @param filters Optional filter parameters
   * @param options Additional request options
   * @returns Promise with [feature] list
   */
  async get[Feature]List(
    filters?: [Feature]FilterParams,
    options?: RequestOptions
  ): Promise<[Feature]Response[]> {
    console.log('Service - get[Feature]List - Filters:', filters)
    
    const params = {
      ...filters,
      ...options?.params
    }
    
    return await [feature]Endpoints.get[Feature]List({ ...options, params })
  },

  /**
   * Get [feature] by ID
   * @param id [Feature] ID
   * @param options Additional request options
   * @returns Promise with [feature] details
   */
  async get[Feature]ById(
    id: string,
    options?: RequestOptions
  ): Promise<[Feature]Response> {
    console.log('Service - get[Feature]ById - ID:', id)
    
    return await [feature]Endpoints.get[Feature]ById({ 
      ...options, 
      params: { id, ...options?.params } 
    })
  },

  /**
   * Create new [feature]
   * @param data [Feature] creation data
   * @param options Additional request options
   * @returns Promise with created [feature]
   */
  async create[Feature](
    data: [Feature]Request,
    options?: RequestOptions
  ): Promise<[Feature]Response> {
    console.log('Service - create[Feature] - Data:', data)
    
    return await [feature]Endpoints.create[Feature](data, options)
  },

  /**
   * Update existing [feature]
   * @param id [Feature] ID
   * @param data [Feature] update data
   * @param options Additional request options
   * @returns Promise with updated [feature]
   */
  async update[Feature](
    id: string,
    data: Partial<[Feature]Request>,
    options?: RequestOptions
  ): Promise<[Feature]Response> {
    console.log('Service - update[Feature] - ID:', id, 'Data:', data)
    
    return await [feature]Endpoints.update[Feature]({
      ...data,
      ...options,
      params: { id, ...options?.params }
    })
  },

  /**
   * Delete [feature]
   * @param id [Feature] ID
   * @param options Additional request options
   * @returns Promise with deleted [feature]
   */
  async delete[Feature](
    id: string,
    options?: RequestOptions
  ): Promise<[Feature]Response> {
    console.log('Service - delete[Feature] - ID:', id)
    
    return await [feature]Endpoints.delete[Feature]({ 
      ...options, 
      params: { id, ...options?.params } 
    })
  }
}
```

**Best Practices for Services:**
- Add console.log for debugging
- Handle path parameters properly
- Use async/await consistently
- Include comprehensive error handling
- Follow consistent parameter patterns

## Step 4: Create React Query Hooks

Create `lib/hooks/use-[feature].ts`:

```typescript
'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAppStore } from '@/lib/zustand/store-provider'
import { [feature]Service } from '@/lib/services/api/services/[feature].service'
import { ApiError } from '@/lib/services/api/interceptors'
import type { StoreState } from '@/lib/zustand/store'
import type { 
  [Feature]Request,
  [Feature]Response,
  [Feature]FilterParams
} from '@/lib/services/api/models/[feature].models'
import { toast } from 'sonner'

/**
 * Hook for managing [feature] operations
 */
export function use[Feature]() {
  const queryClient = useQueryClient()
  const setLoading = useAppStore((state: StoreState) => state.setLoading)
  const setError = useAppStore((state: StoreState) => state.setError)

  /**
   * Query for [feature] list
   */
  const use[Feature]List = (filters?: [Feature]FilterParams) => {
    return useQuery({
      queryKey: ['[feature]-list', filters],
      queryFn: async () => {
        setLoading(true)
        try {
          return await [feature]Service.get[Feature]List(filters)
        } catch (error) {
          const message = error instanceof ApiError
            ? error.message
            : 'Failed to fetch [feature] list.'
          setError(message)
          throw error
        } finally {
          setLoading(false)
        }
      },
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1
    })
  }

  /**
   * Query for single [feature]
   */
  const use[Feature]ById = (id: string) => {
    return useQuery({
      queryKey: ['[feature]', id],
      queryFn: async () => {
        setLoading(true)
        try {
          return await [feature]Service.get[Feature]ById(id)
        } catch (error) {
          const message = error instanceof ApiError
            ? error.message
            : 'Failed to fetch [feature] details.'
          setError(message)
          throw error
        } finally {
          setLoading(false)
        }
      },
      enabled: !!id,
      staleTime: 5 * 60 * 1000,
      retry: 1
    })
  }

  /**
   * Mutation for creating [feature]
   */
  const create[Feature]Mutation = useMutation({
    mutationFn: async (data: [Feature]Request) => {
      setLoading(true)
      try {
        return await [feature]Service.create[Feature](data)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to create [feature].'
        setError(message)
        toast.error(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    onSuccess: (data: [Feature]Response) => {
      queryClient.invalidateQueries({ queryKey: ['[feature]-list'] })
      toast.success('[Feature] created successfully')
    }
  })

  /**
   * Mutation for updating [feature]
   */
  const update[Feature]Mutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<[Feature]Request> }) => {
      setLoading(true)
      try {
        return await [feature]Service.update[Feature](id, data)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to update [feature].'
        setError(message)
        toast.error(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    onSuccess: (data: [Feature]Response) => {
      queryClient.invalidateQueries({ queryKey: ['[feature]-list'] })
      queryClient.invalidateQueries({ queryKey: ['[feature]', data.id] })
      toast.success('[Feature] updated successfully')
    }
  })

  /**
   * Mutation for deleting [feature]
   */
  const delete[Feature]Mutation = useMutation({
    mutationFn: async (id: string) => {
      setLoading(true)
      try {
        return await [feature]Service.delete[Feature](id)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to delete [feature].'
        setError(message)
        toast.error(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    onSuccess: (data: [Feature]Response) => {
      queryClient.invalidateQueries({ queryKey: ['[feature]-list'] })
      queryClient.removeQueries({ queryKey: ['[feature]', data.id] })
      toast.success('[Feature] deleted successfully')
    }
  })

  /**
   * Helper functions for easier component usage
   */
  const create[Feature] = async (data: [Feature]Request) => {
    return create[Feature]Mutation.mutateAsync(data)
  }

  const update[Feature] = async (id: string, data: Partial<[Feature]Request>) => {
    return update[Feature]Mutation.mutateAsync({ id, data })
  }

  const delete[Feature] = async (id: string) => {
    return delete[Feature]Mutation.mutateAsync(id)
  }

  return {
    // Query hooks
    use[Feature]List,
    use[Feature]ById,
    
    // CRUD operations
    create[Feature],
    update[Feature],
    delete[Feature],
    
    // Loading states
    isCreating: create[Feature]Mutation.isPending,
    isUpdating: update[Feature]Mutation.isPending,
    isDeleting: delete[Feature]Mutation.isPending,
    
    // Direct access to mutations if needed
    create[Feature]Mutation,
    update[Feature]Mutation,
    delete[Feature]Mutation
  }
}
```

**Best Practices for Hooks:**
- Use proper error handling with ApiError
- Include loading states in Zustand store
- Add toast notifications for user feedback
- Implement proper cache invalidation
- Use conditional query enabling when needed
- Provide both hook and direct function access

## Step 5: Update Index Files

Add exports to `lib/services/api/models/index.ts`:
```typescript
export * from './[feature].models';
```

Add exports to `lib/services/api/endpoints/index.ts`:
```typescript
export * from './[feature].endpoints';
```

## Step 6: Component Usage

Example component usage:

```typescript
'use client'

import { use[Feature] } from '@/lib/hooks/use-[feature]'
import { useState } from 'react'
import { toast } from 'sonner'

export default function [Feature]Component() {
  const { 
    use[Feature]List, 
    create[Feature], 
    update[Feature], 
    delete[Feature],
    isCreating,
    isUpdating,
    isDeleting
  } = use[Feature]()

  const { data: [feature]List, isLoading, error, refetch } = use[Feature]List()

  const handleCreate = async (data: [Feature]Request) => {
    try {
      await create[Feature](data)
      // Success toast handled by hook
    } catch (error) {
      // Error toast handled by hook
      console.error('Create failed:', error)
    }
  }

  const handleUpdate = async (id: string, data: Partial<[Feature]Request>) => {
    try {
      await update[Feature](id, data)
    } catch (error) {
      console.error('Update failed:', error)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await delete[Feature](id)
    } catch (error) {
      console.error('Delete failed:', error)
    }
  }

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>

  return (
    <div>
      {/* Component JSX */}
      <button 
        onClick={() => handleCreate(formData)}
        disabled={isCreating}
      >
        {isCreating ? 'Creating...' : 'Create [Feature]'}
      </button>
    </div>
  )
}
```

## Common Patterns

### Date Range Filtering
```typescript
// In models
export interface DateRangeFilter {
  startDate?: string
  endDate?: string
}

// In service
const params = {
  ...startDate && endDate && { 
    'dateRange': `${startDate}-${endDate}` 
  }
}
```

### Pagination
```typescript
// In models
export interface PaginationParams {
  page: number
  limit: number
}

// In service
async getList(page = 0, size = 20, filters?: FilterParams) {
  const params = {
    page,
    size,
    ...filters
  }
  return await endpoints.getList({ params })
}
```

### Path Parameters
```typescript
// Endpoint definition
endpoint<RequestOptions, Response>(
  `${path}resource/{id}/sub-resource/{subId}`,
  'GET'
)

// Service usage
await endpoints.getResource({ 
  params: { id: 'main-id', subId: 'sub-id' }
})
```

## Checklist

Before submitting your API implementation:

- [ ] Models define clear TypeScript interfaces
- [ ] Endpoints use proper HTTP methods and paths
- [ ] Services include error handling and logging
- [ ] Hooks integrate with React Query and Zustand
- [ ] Index files export new modules
- [ ] JSDoc comments document all public methods
- [ ] Loading states are properly managed
- [ ] Error messages are user-friendly
- [ ] Toast notifications provide feedback
- [ ] Cache invalidation works correctly
- [ ] TypeScript types are properly used throughout
- [ ] Path parameters are handled correctly
- [ ] Query parameters are formatted properly

## Real-World Example

See the Business Vehicle Calendar API implementation:
- `lib/services/api/models/vehicle.models.ts` (calendar interfaces)
- `lib/services/api/endpoints/vehicle.endpoints.ts` (calendar endpoints)
- `lib/services/api/services/vehicle.service.ts` (calendar services)
- `lib/hooks/use-business-calendar.ts` (calendar hook)

This follows all the patterns described in this guide and serves as a reference implementation. 