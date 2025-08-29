'use client'

import { useQuery } from '@tanstack/react-query'
import { filterService } from '@/lib/services/api/services/filter.service'
import { FilterResponse } from '@/lib/services/api/models/filter.models'
import { ApiError } from '@/lib/services/api/interceptors/error.interceptor'

/**
 * Hook for interacting with filters
 * @returns Filter related functions and data
 */
export function useFilters() {
  const {
    data: filters,
    isLoading,
    isError,
    error,
    refetch
  } = useQuery<FilterResponse, Error>({
    queryKey: ['filters', 'public', 'vehicle'],
    queryFn: async () => {
      try {
        return await filterService.getPublicVehicleFilters()
      } catch (err) {
        const error = err instanceof ApiError
          ? err
          : new Error('Failed to fetch filter definitions')
        throw error
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1
  })


  return {
    filters,
    isLoading,
    isError,
    error,
    refetch,
  }
} 