'use client'

import { useQuery } from '@tanstack/react-query'
import { vehicleService } from '@/lib/services/api/services/vehicle.service'
import { SecureVehicleListResponse, Vehicle } from '@/lib/services/api/models/vehicle.models'
import { ApiError } from '@/lib/services/api/interceptors/error.interceptor'

/**
 * Hook for fetching host vehicles with pagination
 * @param page Page number (0-based)
 * @param size Number of items per page
 * @returns Vehicles data, loading state, error state, and refetch function
 */
export function useVehicles(page = 0, size = 20) {
  const {
    data,
    isLoading,
    isError,
    error,
    refetch
  } = useQuery<SecureVehicleListResponse, Error>({
    queryKey: ['vehicles', 'secured', page, size],
    queryFn: async () => {
      try {
        return await vehicleService.getVehicles(page, size)
      } catch (err) {
        const error = err instanceof ApiError
          ? err
          : new Error('Failed to fetch vehicles')
        throw error
      }
    },
    staleTime: 1 * 60 * 1000 // 1 minute
  })

  return {
    vehicles: data?.content || [],
    pagination: data ? {
      currentPage: data.number,
      totalPages: data.totalPages,
      totalElements: data.totalElements,
      isFirstPage: data.first,
      isLastPage: data.last
    } : null,
    isLoading,
    isError,
    error,
    refetch
  }
}

/**
 * Hook for fetching a single vehicle by ID
 * @param id Vehicle ID
 * @returns Vehicle data, loading state, error state, and refetch function
 */
export function useVehicleById(id?: string) {
  const {
    data: vehicle,
    isLoading,
    isError,
    error,
    refetch
  } = useQuery<Vehicle, Error>({
    queryKey: ['vehicle', 'details', id],
    queryFn: async () => {
      if (!id) {
        throw new Error('Vehicle ID is required')
      }
      try {
        return await vehicleService.getVehicleById(id)
      } catch (err) {
        const error = err instanceof ApiError
          ? err
          : new Error('Failed to fetch vehicle details')
        throw error
      }
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000 // 5 minutes
  })

  return {
    vehicle,
    isLoading,
    isError,
    error,
    refetch
  }
} 