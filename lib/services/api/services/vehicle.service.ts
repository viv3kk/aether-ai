import { vehicleEndpoints } from '../endpoints/vehicle.endpoints'
import { 
  Vehicle, 
  SecureVehicleListResponse, 
  PublicVehicleListResponse, 
  VehicleSearchOptions, 
  BusinessVehicleListResponse,
  BusinessVehicleDetails,
  UpdateBusinessVehicleRequest,
  UpdateBusinessVehiclePricingRequest,
  UpdateBusinessVehicleDiscountRequest,
  BusinessVehicleDiscountResponse,
  BusinessVehicleCalendarResponse,
  BlockVehicleDatesRequest,
  BlockVehicleDatesResponse,
  UnblockVehicleDatesRequest,
  UnblockVehicleDatesResponse
} from '../models/vehicle.models'
import { RequestOptions } from '../types'

/**
 * Service for vehicle-related operations
 */
export const vehicleService = {
  /**
   * Get list of host vehicles with pagination (secure endpoint)
   * @param page Page number (0-based)
   * @param size Page size
   * @param options Additional request options
   * @returns Promise with paginated vehicle list response
   */
  async getVehicles(page = 0, size = 20, options?: RequestOptions): Promise<SecureVehicleListResponse> {
    const params = {
      page,
      size,
      ...options?.params
    }
    return await vehicleEndpoints.getVehicles({ ...options, params })
  },

  /**
   * Get a single vehicle by ID (secure endpoint)
   * @param id Vehicle ID
   * @param options Request options
   * @returns Promise with vehicle details
   */
  async getVehicleById(id: string, options?: RequestOptions): Promise<Vehicle> {
    return await vehicleEndpoints.getVehicleById({ ...options, params: { id } })
  },

  /**
   * Get public vehicles with filtering
   * @param searchOptions Search options for filtering vehicles
   * @returns Promise resolving to list of matching vehicles
   */
  async getPublicVehicles(searchOptions: VehicleSearchOptions): Promise<PublicVehicleListResponse> {
    // Convert the user-friendly search options to API query parameters
    const params: Record<string, string> = {}

    // Required parameters
    // Location is the required filter
    if (searchOptions.location) {
      const { lat, lon, radiusMeters = 10000 } = searchOptions.location
      params['location-nearTo'] = `${lat},${lon},${radiusMeters}`
    }

    if (searchOptions.fromEpoch && searchOptions.toEpoch) {
      params['bookingDates-singleDateRange'] = `${searchOptions.fromEpoch}-${searchOptions.toEpoch}`
    }

    // Price range is optional
    if (searchOptions.priceRange) {
      params['dailyPrice-range'] = `${searchOptions.priceRange.min}-${searchOptions.priceRange.max}`
    }

    // Optional parameters
    if (searchOptions.modelYearRange) {
      params['modelYear-range'] = `${searchOptions.modelYearRange.min}-${searchOptions.modelYearRange.max}`
    }

    if (searchOptions.fuelTypes?.length) {
      params['fuelType-in'] = searchOptions.fuelTypes.join(',')
    }

    if (searchOptions.vehicleTypes?.length) {
      params['vehicleType-in'] = searchOptions.vehicleTypes.join(',')
    }

    if (searchOptions.transmissionTypes?.length) {
      params['transmissionType-in'] = searchOptions.transmissionTypes.join(',')
    }

    if (searchOptions.minSeats !== undefined) {
      params['noOfSeats-gte'] = searchOptions.minSeats.toString()
    }

    console.log('[VehicleService] Calling getPublicVehicles with params:', params)
    console.log('[VehicleService] Original search options:', searchOptions)

    return await vehicleEndpoints.getPublicVehicles({ params })
  },

  /**
   * Get list of business vehicles (secure endpoint)
   * @param options Additional request options
   * @returns Promise with vehicle list response
   */
  async getBusinessVehicles(options: RequestOptions = {}): Promise<BusinessVehicleListResponse> {
    return await vehicleEndpoints.getBusinessVehicles(options)
  },
  
  /**
   * Get business vehicle details by ID (secure endpoint)
   * @param id Vehicle ID
   * @param options Additional request options
   * @returns Promise with detailed business vehicle information
   */
  async getBusinessVehicleById(id: string, options?: RequestOptions): Promise<BusinessVehicleDetails> {
    console.log('Service - getBusinessVehicleById - ID:', id, 'Options:', options)
    const result = await vehicleEndpoints.getBusinessVehicleById({ id, ...options })
    return result
  },

  /**
   * Update business vehicle details (including pricing, boost, etc.)
   * @param id Vehicle ID
   * @param data Data to update (can include pricing, boost percentage, etc.)
   * @param options Additional request options
   * @returns Promise with updated business vehicle details
   */
  async updateBusinessVehicle(
    id: string, 
    data: UpdateBusinessVehicleRequest,
    options?: RequestOptions
  ): Promise<BusinessVehicleDetails> {
    console.log('Service - updateBusinessVehicle - ID:', id, 'Data:', data)
    
    const requestOptions = {
      ...options,
      params: {
        ...(options?.params || {}),
        id
      }
    }
    
    // Using type assertion here due to the existing endpoint signature.
    // The endpoint expects UpdateBusinessVehiclePricingRequest but we're sending
    // the more generic UpdateBusinessVehicleRequest. This assumes the backend
    // can handle the additional fields like boostPricingInPercentage.
    return await vehicleEndpoints.updateBusinessVehiclePricing(
      data as UpdateBusinessVehiclePricingRequest, // Type assertion to match endpoint expectation
      requestOptions
    )
  },

  /**
   * Update business vehicle discounts
   * @param id Vehicle ID
   * @param data Discount data to update
   * @param options Additional request options
   * @returns Promise with updated discount response
   */
  async updateBusinessVehicleDiscount(
    id: string, 
    data: UpdateBusinessVehicleDiscountRequest, 
    options?: RequestOptions
  ): Promise<BusinessVehicleDiscountResponse> {
    console.log('Service - updateBusinessVehicleDiscount - ID:', id, 'Data:', data)
    
    const requestOptions = {
      ...options,
      params: {
        ...(options?.params || {}),
        id
      }
    }
    
    return await vehicleEndpoints.updateBusinessVehicleDiscount(data, requestOptions)
  },

  /**
   * Get business vehicle discounts by ID
   * @param id Vehicle ID
   * @param options Additional request options
   * @returns Promise with business vehicle discount details
   */
  async getBusinessVehicleDiscount(
    id: string, 
    options?: RequestOptions
  ): Promise<BusinessVehicleDiscountResponse> {
    console.log('Service - getBusinessVehicleDiscount - ID:', id)
    
    return await vehicleEndpoints.getBusinessVehicleDiscount({ id, ...options })
  },

  /**
   * Get business vehicle calendar with blocked dates
   * @param dateRangeEpoch Optional date range in epoch format (e.g., "1746310605-1751699405")
   * @param options Additional request options
   * @returns Promise with business vehicle calendar response
   */
  async getBusinessVehicleCalendar(
    dateRangeEpoch?: string,
    options?: RequestOptions
  ): Promise<BusinessVehicleCalendarResponse> {
    console.log('Service - getBusinessVehicleCalendar - Date Range:', dateRangeEpoch)
    
    const params = {
      ...(dateRangeEpoch && { 'bookingDates-singleDateRange': dateRangeEpoch }),
      ...options?.params
    }
    
    return await vehicleEndpoints.getBusinessVehicleCalendar({ ...options, params })
  },

  /**
   * Block vehicle dates
   * @param blockData Block dates request with vehicle ID and date range
   * @param options Additional request options
   * @returns Promise with blocked date response
   */
  async blockVehicleDates(
    blockData: BlockVehicleDatesRequest,
    options?: RequestOptions
  ): Promise<BlockVehicleDatesResponse> {
    console.log('Service - blockVehicleDates - Vehicle ID:', blockData.vehicleId, 'Block Data:', blockData)
    
    return await vehicleEndpoints.blockVehicleDates(blockData, {
      ...options,
      params: { vehicleId: blockData.vehicleId, ...options?.params }
    })
  },

  /**
   * Unblock vehicle dates (delete blocked date)
   * @param vehicleId Vehicle ID to unblock dates for
   * @param blockedDateId Blocked date ID to remove
   * @param options Additional request options
   * @returns Promise with unblocked date response
   */
  async unblockVehicleDates(
    unblockData: UnblockVehicleDatesRequest,
    options?: RequestOptions
  ): Promise<UnblockVehicleDatesResponse> {
    console.log('Service - unblockVehicleDates - Vehicle ID:', unblockData.vehicleId, 'Blocked Date ID:', unblockData.blockedDateId)
    
    return await vehicleEndpoints.unblockVehicleDates({
      ...unblockData,
      ...options,
      params: { vehicleId: unblockData.vehicleId, blockedDateId: unblockData.blockedDateId, ...options?.params }
    })
  }
} 