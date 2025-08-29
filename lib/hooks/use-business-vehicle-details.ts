'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { vehicleService } from '@/lib/services/api/services/vehicle.service'
import { BusinessVehicleDetails, UpdateBusinessVehiclePricingRequest, UpdateBusinessVehicleRequest, UnblockVehicleDatesRequest } from '@/lib/services/api/models/vehicle.models'
import { ApiError } from '@/lib/services/api/interceptors/error.interceptor'
import { useParams } from 'next/navigation'
import { toast } from 'sonner'

/**
 * Hook for fetching and updating business vehicle details using ID from the URL
 * @returns Business vehicle details, loading state, error state, and functions to update the vehicle
 */
export function useBusinessVehicleDetails() {
  const queryClient = useQueryClient()
  const params = useParams()
  const id = params?.id as string
  
  console.log('Vehicle details - URL params:', params)
  console.log('Vehicle details - ID extracted:', id)

  // Query for fetching vehicle details
  const {
    data: vehicle,
    isLoading,
    isError,
    error,
    refetch
  } = useQuery<BusinessVehicleDetails, Error>({
    queryKey: ['vehicles', 'business', 'details', id],
    queryFn: async () => {
      if (!id) {
        throw new Error('Vehicle ID is required')
      }
      
      console.log('Fetching vehicle details for ID:', id)
      try {
        return await vehicleService.getBusinessVehicleById(id)
      } catch (err) {
        console.error('Error fetching vehicle details:', err)
        const error = err instanceof ApiError
          ? err
          : new Error('Failed to fetch business vehicle details')
        throw error
      }
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000 // 5 minutes
  })

  // Query for fetching vehicle discounts
  const {
    data: discounts,
    isLoading: isDiscountsLoading,
    isError: isDiscountsError,
    error: discountsError,
    refetch: refetchDiscounts
  } = useQuery({
    queryKey: ['vehicles', 'business', 'discounts', id],
    queryFn: async () => {
      if (!id) {
        throw new Error('Vehicle ID is required')
      }
      
      console.log('Fetching vehicle discounts for ID:', id)
      try {
        return await vehicleService.getBusinessVehicleDiscount(id)
      } catch (err) {
        console.error('Error fetching vehicle discounts:', err)
        const error = err instanceof ApiError
          ? err
          : new Error('Failed to fetch business vehicle discounts')
        throw error
      }
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000 // 5 minutes
  })

  // Generic mutation for updating vehicle data (pricing, boost, etc.)
  const vehicleUpdateMutation = useMutation({
    mutationFn: async (updateData: UpdateBusinessVehicleRequest) => {
      if (!id) {
        throw new Error('Vehicle ID is required')
      }
      
      console.log('Updating vehicle data:', updateData)
      return await vehicleService.updateBusinessVehicle(id, updateData)
    },
    onSuccess: () => {
      // Invalidate and refetch the vehicle data
      queryClient.invalidateQueries({ queryKey: ['vehicles', 'business', 'details', id] })
    },
    onError: (error) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const message = error instanceof ApiError
        ? error.message
        : 'Failed to update vehicle'
      console.error('Error updating vehicle:', error)
      throw error // Re-throw to let individual functions handle their own error messages
    }
  })

  /**
   * Update the vehicle pricing
   * @param pricingData Complete pricing data to update
   * @returns Promise that resolves when the update is complete
   */
  const updatePricing = async (pricingData: UpdateBusinessVehiclePricingRequest): Promise<void> => {
    try {
      await vehicleUpdateMutation.mutateAsync({ pricing: pricingData.pricing })
      toast.success('Pricing updated successfully')
    } catch (error) {
      const message = error instanceof ApiError
        ? error.message
        : 'Failed to update pricing'
      toast.error(message)
      throw error
    }
  }

  /**
   * Update the last-minute boost percentage
   * @param boostPercentage The boost percentage to set (0-100)
   * @returns Promise that resolves when the update is complete
   */
  const updateLastMinuteBoost = async (boostPercentage: number): Promise<void> => {
    try {
      await vehicleUpdateMutation.mutateAsync({ 
        pricing: { 
          boostPricingInPercentage: boostPercentage 
        } 
      })
      toast.success('Last-minute boost settings saved successfully')
    } catch (error) {
      const message = error instanceof ApiError
        ? error.message
        : 'Failed to save boost settings'
      toast.error(message)
      throw error
    }
  }

  /**
   * Update discount settings
   * @param discounts Object containing discount percentages for different durations
   * @returns Promise that resolves when the update is complete
   */
  const updateDiscounts = async (discounts: {
    threeDaysDiscount?: number
    oneWeekDiscount?: number
    twoWeekDiscount?: number
    threeWeekDiscount?: number
    oneMonthDiscount?: number
    twoMonthDiscount?: number
    threeMonthDiscount?: number
  }): Promise<void> => {
    // Convert optional fields to required fields with default values
    const requiredDiscounts = {
      threeDaysDiscount: discounts.threeDaysDiscount ?? 0,
      oneWeekDiscount: discounts.oneWeekDiscount ?? 0,
      twoWeekDiscount: discounts.twoWeekDiscount ?? 0,
      threeWeekDiscount: discounts.threeWeekDiscount ?? 0,
      oneMonthDiscount: discounts.oneMonthDiscount ?? 0,
      twoMonthDiscount: discounts.twoMonthDiscount ?? 0,
      threeMonthDiscount: discounts.threeMonthDiscount ?? 0
    }
    
    // Use the dedicated discount API
    await updateVehicleDiscounts(requiredDiscounts)
  }

  /**
   * Update vehicle discounts using dedicated discount API
   * @param discounts Complete discount data for all durations
   * @returns Promise that resolves when the update is complete
   */
  const updateVehicleDiscounts = async (discounts: {
    threeDaysDiscount: number
    oneWeekDiscount: number
    twoWeekDiscount: number
    threeWeekDiscount: number
    oneMonthDiscount: number
    twoMonthDiscount: number
    threeMonthDiscount: number
  }): Promise<void> => {
    try {
      if (!id) {
        throw new Error('Vehicle ID is required')
      }
      
      console.log('Updating vehicle discounts via dedicated API:', discounts)
      await vehicleService.updateBusinessVehicleDiscount(id, discounts)
      
      // Invalidate and refetch the vehicle data
      queryClient.invalidateQueries({ queryKey: ['vehicles', 'business', 'details', id] })
      queryClient.invalidateQueries({ queryKey: ['vehicles', 'business', 'discounts', id] })
      toast.success('Discount settings saved successfully')
    } catch (error) {
      const message = error instanceof ApiError
        ? error.message
        : 'Failed to save discount settings'
      toast.error(message)
      throw error
    }
  }

  /**
   * Generic update function for any vehicle data
   * @param updateData Data to update
   * @returns Promise that resolves when the update is complete
   */
  const updateVehicle = async (updateData: UpdateBusinessVehicleRequest): Promise<void> => {
    await vehicleUpdateMutation.mutateAsync(updateData)
  }

  /**
   * Unblock vehicle dates
   * @param unblockData Data to unblock dates
   * @returns Promise that resolves when the unblock is complete
   */
  const unblockDates = async (unblockData: UnblockVehicleDatesRequest): Promise<void> => {
    try {
      await vehicleService.unblockVehicleDates(unblockData)
      queryClient.invalidateQueries({ queryKey: ['vehicles', 'business', 'details', id] })
      toast.success('Dates unblocked successfully')
    } catch (error) {
      const message = error instanceof ApiError
        ? error.message
        : 'Failed to unblock dates'
      toast.error(message)
      throw error
    }
  }

  return {
    vehicle,
    isLoading,
    isError,
    error,
    refetch,
    isEmpty: !vehicle,
    discounts,
    isDiscountsLoading,
    isDiscountsError,
    discountsError,
    refetchDiscounts,
    updatePricing,
    updateLastMinuteBoost,
    updateDiscounts,
    updateVehicleDiscounts,
    updateVehicle,
    unblockDates,
    isUpdating: vehicleUpdateMutation.isPending
  }
} 