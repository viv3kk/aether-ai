'use client'

import { useQuery } from '@tanstack/react-query'
import { telematicsService } from '@/lib/services/api/services/telematics.service'
import { useAppStore } from '@/lib/zustand/store-provider'
import { ApiError } from '@/lib/services/api/interceptors'
import type { StoreState } from '@/lib/zustand/store'

/**
 * Hook for getting vehicle telematics information from telematics
 * @param vehicleId ID of the vehicle
 * @param imei IMEI number of the telematics device
 * @param options Additional options for the query
 * @returns Query result with vehicle telematics information
 */
export function useVehicleTelematicsInfo(
  vehicleId: string,
  imei: string,
  options?: {
    enabled?: boolean
    staleTime?: number
    refetchInterval?: number
  }
) {
  const setLoading = useAppStore((state: StoreState) => state.setLoading)
  const setError = useAppStore((state: StoreState) => state.setError)

  return useQuery({
    queryKey: ['telematics', 'vehicle-telematics-info', vehicleId, imei],
    queryFn: async () => {
      setLoading(true)
      try {
        return await telematicsService.getVehicleTelematicsInfo(vehicleId, imei)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to fetch vehicle telematics information.'
        setError(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    enabled: options?.enabled !== false && !!vehicleId && !!imei,
    staleTime: options?.staleTime || 30 * 1000, // 30 seconds
    refetchInterval: options?.refetchInterval || 60 * 1000, // 1 minute
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    refetchOnWindowFocus: false,
    refetchOnReconnect: true
  })
}

/**
 * Hook for getting trip telematics details from telematics
 * @param vehicleId ID of the vehicle
 * @param transactionId ID of the trip transaction
 * @param imei IMEI number of the telematics device
 * @param options Additional options for the query
 * @returns Query result with trip telematics details
 */
export function useTripTelematicsDetails(
  vehicleId: string,
  transactionId: string,
  imei: string,
  options?: {
    enabled?: boolean
    staleTime?: number
    refetchInterval?: number
  }
) {
  const setLoading = useAppStore((state: StoreState) => state.setLoading)
  const setError = useAppStore((state: StoreState) => state.setError)

  return useQuery({
    queryKey: ['telematics', 'trip-telematics-details', vehicleId, transactionId, imei],
    queryFn: async () => {
      setLoading(true)
      try {
        return await telematicsService.getTripTelematicsDetails(vehicleId, transactionId, imei)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to fetch trip telematics details.'
        setError(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    enabled: options?.enabled !== false && !!vehicleId && !!transactionId && !!imei,
    staleTime: options?.staleTime || 30 * 1000, // 30 seconds
    refetchInterval: options?.refetchInterval || 60 * 1000, // 1 minute
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    refetchOnWindowFocus: false,
    refetchOnReconnect: true
  })
}

/**
 * Hook for getting vehicle telematics overview data
 * @param vehicleId ID of the vehicle
 * @param options Additional options for the query
 * @returns Query result with vehicle telematics overview data
 */
export function useVehicleTelematicsOverview(
  vehicleId: string,
  options?: {
    enabled?: boolean
    staleTime?: number
    refetchInterval?: number
  }
) {
  const setLoading = useAppStore((state: StoreState) => state.setLoading)
  const setError = useAppStore((state: StoreState) => state.setError)

  return useQuery({
    queryKey: ['telematics', 'vehicle-telematics-overview', vehicleId],
    queryFn: async () => {
      setLoading(true)
      try {
        return await telematicsService.getVehicleTelematicsOverview(vehicleId)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to fetch vehicle telematics overview.'
        setError(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    enabled: options?.enabled !== false && !!vehicleId,
    staleTime: options?.staleTime || 30 * 1000, // 30 seconds
    refetchInterval: options?.refetchInterval || 60 * 1000, // 1 minute
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    refetchOnWindowFocus: false,
    refetchOnReconnect: true
  })
} 