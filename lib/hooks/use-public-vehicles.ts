'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { vehicleService } from '@/lib/services/api/services/vehicle.service'
import { PublicVehicleListResponse, VehicleSearchOptions } from '@/lib/services/api/models/vehicle.models'
import { ApiError } from '@/lib/services/api/interceptors/error.interceptor'

/**
 * Hook for interacting with public vehicles listing
 * @returns Functions and data for public vehicles
 */
export function usePublicVehicles() {
  const [searchOptions, setSearchOptions] = useState<VehicleSearchOptions>({
    priceRange: { min: 50, max: 1000 }, // Default price range
    location: undefined,
    fromEpoch: undefined,
    toEpoch: undefined,
    modelYearRange: { min: 2014, max: 2024 }, // Default model year range
    fuelTypes: [],
    vehicleTypes: [],
    transmissionTypes: [],
    minSeats: undefined
  })

  const {
    data: vehicles,
    isLoading,
    isError,
    error,
    refetch
  } = useQuery<PublicVehicleListResponse, Error>({
    queryKey: ['vehicles', 'public', searchOptions],
    queryFn: async () => {
      try {
        // Skip the API call if required parameters are not set
        const { location, fromEpoch, toEpoch, priceRange } = searchOptions
        if (!location || !fromEpoch || !toEpoch || !priceRange) {
          return [] // Return an empty array if not all required parameters are provided
        }
        
        return await vehicleService.getPublicVehicles(searchOptions)
      } catch (err) {
        const error = err instanceof ApiError
          ? err
          : new Error('Failed to fetch vehicles')
        throw error
      }
    },
    staleTime: 1 * 60 * 1000, // 1 minute
    retry: 1,
    enabled: !!searchOptions.location && !!searchOptions.fromEpoch && !!searchOptions.toEpoch
  })

  /**
   * Update search options and trigger a refetch
   * @param newOptions Updated search options
   */
  const updateSearch = (newOptions: Partial<VehicleSearchOptions>) => {
    setSearchOptions(prev => ({
      ...prev,
      ...newOptions
    }))
  }

  /**
   * Set location for the search
   * @param lat Latitude
   * @param lon Longitude
   * @param radiusMeters Radius in meters (default: 10000)
   */
  const setLocation = (lat: number, lon: number, radiusMeters: number = 10000) => {
    updateSearch({ location: { lat, lon, radiusMeters } })
  }

  /**
   * Set the date range for the search
   * @param fromEpoch Start date in epoch seconds
   * @param toEpoch End date in epoch seconds
   */
  const setDateRange = (fromEpoch: number, toEpoch: number) => {
    updateSearch({ fromEpoch, toEpoch })
  }

  /**
   * Set the price range for the search
   * @param min Minimum price
   * @param max Maximum price
   */
  const setPriceRange = (min: number, max: number) => {
    updateSearch({ priceRange: { min, max } })
  }

  /**
   * Clear all filters and search options
   */
  const clearFilters = () => {
    setSearchOptions({
      priceRange: { min: 50, max: 1000 },
      location: searchOptions.location, // Keep the location
      fromEpoch: searchOptions.fromEpoch, // Keep the date range
      toEpoch: searchOptions.toEpoch,
      modelYearRange: { min: 2014, max: 2024 },
      fuelTypes: [],
      vehicleTypes: [],
      transmissionTypes: [],
      minSeats: undefined
    })
  }

  return {
    vehicles,
    isLoading,
    isError,
    error,
    refetch,
    searchOptions,
    updateSearch,
    setLocation,
    setDateRange,
    setPriceRange,
    clearFilters
  }
} 