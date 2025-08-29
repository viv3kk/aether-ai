import { createApiService } from '../client/endpointFactory'
import { 
  AddNotesRequest,
  CancelBookingRequest,
  BookingDetailResponse,
  VerifyDocumentsRequest,
  UpdateCheckInOutDetailRequest,
  CheckInOutDetailDTO,
  PageBookingListingDTO,
} from '../models/booking.models'
import { SuccessDTO } from '../models/common.models'
import { RequestOptions } from '../types'

/**
 * Booking API endpoints
 */
export const bookingEndpoints = createApiService('/secure/bookings', (endpoint, path) => ({
  /**
   * Add notes to a booking
   * @param data Notes request data
   * @returns Success response
   */
  addNotes: endpoint<AddNotesRequest, SuccessDTO>(
    `${path}/{bookingId}`,
    'PATCH'
  ),

  /**
   * Cancel a booking
   * @param data Cancellation request data
   * @returns Cancelled booking response
   */
  cancelBooking: endpoint<CancelBookingRequest, BookingDetailResponse>(
    `${path}/{bookingId}/cancel`,
    'POST'
  ),

  /**
   * Verify documents for a booking
   * @param data Document verification request data
   * @returns Document verification response
   */
  verifyDocuments: endpoint<VerifyDocumentsRequest, BookingDetailResponse>(
    `${path}/{bookingId}/documents`,
    'PATCH'
  ),

  /**
   * Update check-in-out detail for a booking
   * @param data Check-in-out detail update request data
   * @returns Check-in-out detail update response
   */
  updateCheckInOutDetail: endpoint<UpdateCheckInOutDetailRequest, CheckInOutDetailDTO>(
    `${path}/{bookingId}/check-in-out-detail`,
    'PATCH'
  ),

  /**
   * Get list of bookings with optional filtering
   * @param options Request options with query parameters
   * @returns List of bookings with pagination
   */
  getBookings: endpoint<RequestOptions, PageBookingListingDTO>(
    path,
    'GET'
  ),

  /**
   * Get booking details by ID
   * @param options Request options with booking ID parameter
   * @returns Detailed booking information
   */
  getBookingById: endpoint<RequestOptions, BookingDetailResponse>(
    `${path}/{bookingId}`,
    'GET'
  ),

  /**
   * Migrate bookings
   * @returns Success response
   */
  migrateBookings: endpoint<void, SuccessDTO>(
    `${path}/migrate`,
    'PATCH'
  )
})) 