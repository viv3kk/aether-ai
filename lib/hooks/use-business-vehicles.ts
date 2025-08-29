'use client'

import { useQuery } from '@tanstack/react-query'
import { vehicleService } from '@/lib/services/api/services/vehicle.service'
import { BusinessVehicle } from '@/lib/services/api/models/vehicle.models'
import { ApiError } from '@/lib/services/api/interceptors/error.interceptor'

/**
 * Hook for fetching business vehicles
 * @returns Business vehicles data, loading state, error state, and refetch function
 */
export function useBusinessVehicles() {
  const {
    data,
    isLoading,
    isError,
    error,
    refetch
  } = useQuery<BusinessVehicle[], Error>({
    queryKey: ['vehicles', 'business'],
    queryFn: async () => {
      try {
        const response = await vehicleService.getBusinessVehicles()
        return response
      } catch (err) {
        const error = err instanceof ApiError
          ? err
          : new Error('Failed to fetch business vehicles')
        throw error
      }
    },
    staleTime: 30 * 1000, // 30 seconds
    refetchOnWindowFocus: false,
    retry: 1
  })

  const vehicles = Array.isArray(data) ? data : []

  return {
    vehicles,
    isLoading,
    isError,
    error,
    refetch,
    isEmpty: vehicles.length === 0
  }
} 