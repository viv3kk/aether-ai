'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAppStore } from '@/lib/zustand/store-provider'
import { vehicleService } from '@/lib/services/api/services/vehicle.service'
import { ApiError } from '@/lib/services/api/interceptors'
import type { StoreState } from '@/lib/zustand/store'
import type { 
  BlockVehicleDatesRequest,
  BlockVehicleDatesResponse,
  UnblockVehicleDatesResponse
} from '@/lib/services/api/models/vehicle.models'
import { toast } from 'sonner'
import { createDateRangeEpoch, dateToEpochSeconds } from '@/lib/utils/time'

/**
 * Hook for managing business vehicle calendar operations
 */
export function useBusinessCalendar() {
  const queryClient = useQueryClient()
  const setLoading = useAppStore((state: StoreState) => state.setLoading)
  const setError = useAppStore((state: StoreState) => state.setError)

  /**
   * Query for business vehicle calendar data
   */
  const useCalendarData = (dateRangeEpoch?: string) => {
    return useQuery({
      queryKey: ['business-vehicle-calendar', dateRangeEpoch],
      queryFn: async () => {
        setLoading(true)
        try {
          return await vehicleService.getBusinessVehicleCalendar(dateRangeEpoch)
        } catch (error) {
          const message = error instanceof ApiError
            ? error.message
            : 'Failed to fetch calendar data.'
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
   * Mutation for blocking vehicle dates
   */
  const blockDatesMutation = useMutation({
    mutationFn: async ({ vehicleId, blockData }: { vehicleId: string; blockData: BlockVehicleDatesRequest }) => {
      setLoading(true)
      try {
        const requestData = { ...blockData, vehicleId }
        return await vehicleService.blockVehicleDates(requestData)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to block vehicle dates.'
        setError(message)
        toast.error(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    onSuccess: (data: BlockVehicleDatesResponse) => {
      // Invalidate calendar queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['business-vehicle-calendar'] })
      toast.success('Vehicle dates blocked successfully')
    }
  })

  /**
   * Mutation for unblocking vehicle dates
   */
  const unblockDatesMutation = useMutation({
    mutationFn: async ({ vehicleId, blockedDateId }: { vehicleId: string; blockedDateId: string }) => {
      setLoading(true)
      try {
        const requestData = { vehicleId, blockedDateId }
        return await vehicleService.unblockVehicleDates(requestData)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to unblock vehicle dates.'
        setError(message)
        toast.error(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    onSuccess: (data: UnblockVehicleDatesResponse) => {
      // Invalidate calendar queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['business-vehicle-calendar'] })
      toast.success('Vehicle dates unblocked successfully')
    }
  })

  /**
   * Utility function to generate date range in epoch format
   */
  const generateDateRangeEpoch = (startDate: Date, endDate: Date): string => {
    return createDateRangeEpoch(startDate, endDate)
  }

  /**
   * Utility function to convert Date to epoch timestamp for API
   */
  const dateToEpoch = (date: Date): number => {
    return dateToEpochSeconds(date)
  }

  /**
   * Helper function to block dates with proper date conversion
   */
  const blockVehicleDates = async (
    vehicleId: string,
    startDate: Date,
    endDate: Date,
    blockReason: 'HOST' | 'MAINTENANCE' | 'SYSTEM' = 'HOST',
    reason?: string
  ) => {
    const blockData: BlockVehicleDatesRequest = {
      vehicleId,
      dateRange: {
        from: dateToEpoch(startDate),
        to: dateToEpoch(endDate)
      },
      blockReason,
      ...(reason && {
        blockReasonData: { reason }
      })
    }

    return blockDatesMutation.mutateAsync({ vehicleId, blockData })
  }

  /**
   * Helper function to unblock dates
   */
  const unblockVehicleDates = async (vehicleId: string, blockedDateId: string) => {
    return unblockDatesMutation.mutateAsync({ vehicleId, blockedDateId })
  }

  return {
    // Query hook
    useCalendarData,
    
    // Calendar operations
    blockVehicleDates,
    unblockVehicleDates,
    
    // Loading states
    isBlockingDates: blockDatesMutation.isPending,
    isUnblockingDates: unblockDatesMutation.isPending,
    
    // Utility functions
    generateDateRangeEpoch,
    dateToEpoch,
    
    // Direct access to mutations if needed
    blockDatesMutation,
    unblockDatesMutation
  }
} 