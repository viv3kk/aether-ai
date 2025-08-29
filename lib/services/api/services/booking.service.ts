import { bookingEndpoints } from '../endpoints/booking.endpoints'
import type {
  PageBookingListingDTO,
  BookingDetailResponse,
  AddNotesRequest,
  CancelBookingRequest,
  VerifyDocumentsRequest,
  UpdateCheckInOutDetailRequest,
  CheckInOutDetailDTO,
  MultiValueMapStringString,
  Pageable
} from '../models/booking.models'
import { SuccessDTO } from '../models/common.models'
import { RequestOptions } from '../types'

/**
 * Service for booking-related operations
 */
export const bookingService = {
  /**
   * Get list of bookings with optional filtering and pagination
   * @param requestParams Optional filter parameters as MultiValueMap or regular object
   * @param pageable Pagination parameters
   * @param options Additional request options
   * @returns Promise with paginated booking list
   */
  async getBookings(
    requestParams?: MultiValueMapStringString | Record<string, string>,
    pageable?: Pageable,
    options?: RequestOptions
  ): Promise<PageBookingListingDTO> {
    console.log('Service - getBookings - RequestParams:', requestParams, 'Pageable:', pageable)
    
    // Construct the parameters according to OpenAPI spec
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const params: Record<string, any> = {}
    
    // Add requestParams as query parameters
    if (requestParams) {
      Object.entries(requestParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          if (Array.isArray(value)) {
            // Handle MultiValueMapStringString format (string arrays)
            if (value.length > 0) {
              params[key] = value.length === 1 ? value[0] : value.join(',')
            }
          } else {
            // Handle regular object format (single strings)
            params[key] = value
          }
        }
      })
    }
    
    // Add pageable parameters
    if (pageable) {
      params.page = pageable.page || 0
      params.size = pageable.size || 20
      if (pageable.sort && pageable.sort.length > 0) {
        params.sort = pageable.sort.join(',')
      }
    } else {
      // Default pagination
      params.page = 0
      params.size = 20
    }
    
    // Merge with additional options
    const finalParams = {
      ...params,
      ...options?.params
    }
    
    return await bookingEndpoints.getBookings({ ...options, params: finalParams })
  },

  /**
   * Get booking details by ID
   * @param bookingId Booking ID
   * @param options Additional request options
   * @returns Promise with detailed booking information
   */
  async getBookingById(
    bookingId: string,
    options?: RequestOptions
  ): Promise<BookingDetailResponse> {
    console.log('Service - getBookingById - Booking ID:', bookingId)
    
    return await bookingEndpoints.getBookingById({ 
      ...options, 
      params: { bookingId, ...options?.params } 
    })
  },

  /**
   * Add notes to a booking
   * @param bookingId Booking ID
   * @param data Notes request data
   * @param options Additional request options
   * @returns Promise with success response
   */
  async addNotes(
    bookingId: string,
    data: AddNotesRequest,
    options?: RequestOptions
  ): Promise<SuccessDTO> {
    console.log('Service - addNotes - Booking ID:', bookingId, 'Data:', data)
    
    return await bookingEndpoints.addNotes(data, {
      ...options,
      params: { bookingId, ...options?.params }
    })
  },

  /**
   * Cancel a booking
   * @param bookingId Booking ID to cancel
   * @param data Cancellation request data
   * @param options Additional request options
   * @returns Promise with cancelled booking response
   */
  async cancelBooking(
    bookingId: string,
    data: CancelBookingRequest,
    options?: RequestOptions
  ): Promise<BookingDetailResponse> {
    console.log('Service - cancelBooking - Booking ID:', bookingId, 'Data:', data)
    
    return await bookingEndpoints.cancelBooking(data, {
      ...options,
      params: { bookingId, ...options?.params }
    })
  },

  /**
   * Verify documents for a booking
   * @param bookingId Booking ID
   * @param data Document verification request data
   * @param options Additional request options
   * @returns Promise with document verification response
   */
  async verifyDocuments(
    bookingId: string,
    data: VerifyDocumentsRequest,
    options?: RequestOptions
  ): Promise<BookingDetailResponse> {
    console.log('Service - verifyDocuments - Booking ID:', bookingId, 'Data:', data)
    
    return await bookingEndpoints.verifyDocuments(data, {
      ...options,
      params: { bookingId, ...options?.params }
    })
  },

  /**
   * Update check-in-out detail for a booking
   * @param bookingId Booking ID
   * @param data Check-in-out detail update request data
   * @param options Additional request options
   * @returns Promise with check-in-out detail update response
   */
  async updateCheckInOutDetail(
    bookingId: string,
    data: UpdateCheckInOutDetailRequest,
    options?: RequestOptions
  ): Promise<CheckInOutDetailDTO> {
    console.log('Service - updateCheckInOutDetail - Booking ID:', bookingId, 'Data:', data)
    
    return await bookingEndpoints.updateCheckInOutDetail(data, {
      ...options,
      params: { bookingId, ...options?.params }
    })
  },

  /**
   * Helper method to create MultiValueMapStringString from simple filters
   * @param filters Simple filter object
   * @returns MultiValueMapStringString for API consumption
   */
  createRequestParams(filters: {
    status?: string
    vehicleId?: string
    startDate?: string
    endDate?: string
    search?: string
  }): MultiValueMapStringString {
    const requestParams: MultiValueMapStringString = {}
    
    if (filters.status) {
      requestParams.status = [filters.status]
    }
    if (filters.vehicleId) {
      requestParams.vehicleId = [filters.vehicleId]
    }
    if (filters.startDate) {
      requestParams.startDate = [filters.startDate]
    }
    if (filters.endDate) {
      requestParams.endDate = [filters.endDate]
    }
    if (filters.search) {
      requestParams.search = [filters.search]
    }
    
    return requestParams
  },

  /**
   * Migrate bookings
   * @param options Additional request options
   * @returns Promise with success response
   */
  async migrateBookings(
    options?: RequestOptions
  ): Promise<SuccessDTO> {
    console.log('Service - migrateBookings')
    
    return await bookingEndpoints.migrateBookings(undefined, options)
  }
} 