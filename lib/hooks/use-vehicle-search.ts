'use client'

import { useQueryState } from 'nuqs'
import {  useEffect, useCallback } from 'react'
import { useQuery } from '@tanstack/react-query'
import { vehicleService } from '@/lib/services/api/services/vehicle.service'
import { PublicVehicleListResponse, VehicleSearchOptions } from '@/lib/services/api/models/vehicle.models'
import { ApiError } from '@/lib/services/api/interceptors/error.interceptor'
import { dateToEpochSeconds, parseDateRangeEpoch } from '@/lib/utils/time'

// Helper functions for parsing and serializing URL parameters
const parseLocationString = (value: string | null): { lat: number; lon: number; radiusMeters: number } | undefined => {
  if (!value) return undefined
  
  const parts = value.split(',')
  if (parts.length !== 3) return undefined
  
  const lat = parseFloat(parts[0])
  const lon = parseFloat(parts[1])
  const radiusMeters = parseInt(parts[2], 10)
  
  if (isNaN(lat) || isNaN(lon) || isNaN(radiusMeters)) return undefined
  
  return { lat, lon, radiusMeters }
}

const parseDateRangeString = (value: string | null): { fromEpoch: number; toEpoch: number } | undefined => {
  return parseDateRangeEpoch(value)
}

const parseRangeString = (value: string | null): { min: number; max: number } | undefined => {
  if (!value) return undefined
  
  const parts = value.split('-')
  if (parts.length !== 2) return undefined
  
  const min = parseInt(parts[0], 10)
  const max = parseInt(parts[1], 10)
  
  if (isNaN(min) || isNaN(max)) return undefined
  
  return { min, max }
}

/**
 * Hook for managing vehicle search with URL state using nuqs
 * @returns Functions and data for vehicle search with URL syncing
 */
export function useVehicleSearch() {
  // URL state parameters with nuqs
  const [locationParam, setLocationParam] = useQueryState('location-nearTo', { 
    history: 'replace'
  })
  
  const [dateRangeParam, setDateRangeParam] = useQueryState('bookingDates-singleDateRange', {
    history: 'replace'
  })
  
  const [priceRangeParam, setPriceRangeParam] = useQueryState('dailyPrice-range', {
    history: 'replace'
  })
  
  const [modelYearRangeParam, setModelYearRangeParam] = useQueryState('modelYear-range', {
    history: 'replace'
  })
  
  const [fuelTypesParam, setFuelTypesParam] = useQueryState('fuelType-in', {
    history: 'replace'
  })
  
  const [vehicleTypesParam, setVehicleTypesParam] = useQueryState('vehicleType-in', {
    history: 'replace'
  })
  
  const [transmissionTypesParam, setTransmissionTypesParam] = useQueryState('transmissionType-in', {
    history: 'replace'
  })
  
  const [seatsParam, setSeatsParam] = useQueryState('noOfSeats-gte', {
    history: 'replace'
  })

  // Helper functions to update URL parameters
  const setLocation = (latLonOrString: number | string, lon?: number, radiusMeters: number = 10000) => {
    if (typeof latLonOrString === 'string') {
      // If a string is provided, assume it's a comma-separated lat,lon,radius
      setLocationParam(latLonOrString)
    } else if (typeof lon === 'number') {
      // If lat/lon are provided separately as numbers
      setLocationParam(`${latLonOrString},${lon},${radiusMeters}`)
    }
  }

  const setDateRange = useCallback((fromEpoch: number, toEpoch: number) => {
    setDateRangeParam(`${fromEpoch}-${toEpoch}`)
  }, [setDateRangeParam])

  // For development auto-set defaults
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      if (!locationParam) {
        // Default Dallas area coordinates
        setLocationParam('32.833398,-96.76919,10000')
      }
      
      if (!dateRangeParam) {
        // Default to tomorrow through the day after
        const tomorrow = new Date()
        tomorrow.setDate(tomorrow.getDate() + 1)
        tomorrow.setHours(10, 0, 0, 0)
        
        const dayAfter = new Date(tomorrow)
        dayAfter.setDate(dayAfter.getDate() + 1)
        
        const fromEpoch = dateToEpochSeconds(tomorrow)
        const toEpoch = dateToEpochSeconds(dayAfter)
        setDateRange(fromEpoch, toEpoch)
      }
      
      if (!priceRangeParam) {
        setPriceRangeParam('50-1000')
      }
    }
  }, [locationParam, dateRangeParam, priceRangeParam, setLocationParam, setDateRangeParam, setPriceRangeParam, setDateRange])

  // Create search params object for React Query
  const createSearchParams = () => {
    const params: Record<string, string> = {}
    
    if (locationParam) params['location-nearTo'] = locationParam
    if (dateRangeParam) params['bookingDates-singleDateRange'] = dateRangeParam
    if (priceRangeParam) params['dailyPrice-range'] = priceRangeParam
    if (modelYearRangeParam) params['modelYear-range'] = modelYearRangeParam
    if (fuelTypesParam) params['fuelType-in'] = fuelTypesParam
    if (transmissionTypesParam) params['transmissionType-in'] = transmissionTypesParam
    if (vehicleTypesParam) params['vehicleType-in'] = vehicleTypesParam
    if (seatsParam) params['noOfSeats-gte'] = seatsParam
    
    return params
  }
  
  // Convert URL params to search options
  const getSearchOptions = (): VehicleSearchOptions => {
    return {
      location: parseLocationString(locationParam) || undefined,
      ...parseDateRangeString(dateRangeParam) || {},
      priceRange: parseRangeString(priceRangeParam) || { min: 50, max: 1000 },
      modelYearRange: parseRangeString(modelYearRangeParam) || { min: 2014, max: 2024 },
      fuelTypes: fuelTypesParam ? fuelTypesParam.split(',') : [],
      vehicleTypes: vehicleTypesParam ? vehicleTypesParam.split(',') : [],
      transmissionTypes: transmissionTypesParam ? transmissionTypesParam.split(',') : [],
      minSeats: seatsParam ? parseInt(seatsParam, 10) : undefined
    }
  }

  // React Query for vehicles
  const {
    data: vehicles,
    isLoading,
    isError,
    error,
    refetch
  } = useQuery<PublicVehicleListResponse, Error>({
    queryKey: ['vehicles', 'public', getSearchOptions()],
    queryFn: async () => {
      try {
        // Only fetch if we have the required parameters
        const searchOptions = getSearchOptions()
        const { location, fromEpoch, toEpoch } = searchOptions
        
        if (!location || !fromEpoch || !toEpoch) {
          return []
        }
        
        return await vehicleService.getPublicVehicles(searchOptions)
      } catch (err) {
        const error = err instanceof ApiError
          ? err
          : new Error('Failed to fetch vehicles')
        throw error
      }
    },
    staleTime: 30 * 1000, // 30 seconds
    retry: 1,
    enabled: !!locationParam && !!dateRangeParam
  })

  const setPriceRange = (min: number, max: number) => {
    setPriceRangeParam(`${min}-${max}`)
  }

  const setModelYearRange = (min: number, max: number) => {
    setModelYearRangeParam(`${min}-${max}`)
  }

  const toggleFuelType = (fuelType: string) => {
    const currentTypes = fuelTypesParam ? fuelTypesParam.split(',') : []
    if (currentTypes.includes(fuelType)) {
      setFuelTypesParam(currentTypes.filter(t => t !== fuelType).join(',') || null)
    } else {
      setFuelTypesParam([...currentTypes, fuelType].join(','))
    }
  }

  const toggleVehicleType = (vehicleType: string) => {
    const currentTypes = vehicleTypesParam ? vehicleTypesParam.split(',') : []
    if (currentTypes.includes(vehicleType)) {
      setVehicleTypesParam(currentTypes.filter(t => t !== vehicleType).join(',') || null)
    } else {
      setVehicleTypesParam([...currentTypes, vehicleType].join(','))
    }
  }

  const toggleTransmissionType = (transmissionType: string) => {
    const currentTypes = transmissionTypesParam ? transmissionTypesParam.split(',') : []
    if (currentTypes.includes(transmissionType)) {
      setTransmissionTypesParam(currentTypes.filter(t => t !== transmissionType).join(',') || null)
    } else {
      setTransmissionTypesParam([...currentTypes, transmissionType].join(','))
    }
  }

  const setMinSeats = (seats: number | undefined) => {
    setSeatsParam(seats?.toString() || null)
  }

  const clearFilters = () => {
    // Keep location and dates, but clear all other filters
    setModelYearRangeParam(null)
    setFuelTypesParam(null)
    setVehicleTypesParam(null)
    setTransmissionTypesParam(null)
    setSeatsParam(null)
    setPriceRangeParam('50-1000') // Reset to default range
  }

  return {
    // State
    searchParams: createSearchParams(),
    searchOptions: getSearchOptions(),
    vehicles,
    isLoading,
    isError,
    error,
    
    // Actions
    refetch,
    setLocation,
    setDateRange,
    setPriceRange,
    setModelYearRange,
    toggleFuelType,
    toggleVehicleType,
    toggleTransmissionType,
    setMinSeats,
    clearFilters,
    
    // URL state
    locationParam,
    dateRangeParam,
    priceRangeParam,
    modelYearRangeParam,
    fuelTypesParam,
    vehicleTypesParam,
    transmissionTypesParam,
    seatsParam
  }
} 