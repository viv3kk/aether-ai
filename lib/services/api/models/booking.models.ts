

/**
 * Common types for API requests and responses
 */

export interface ErrorField {
  errorCode?: string
  message?: string
}

/**
 * Request interface for adding notes to a booking from OpenAPI spec
 */
export interface AddNotesRequest {
  note: string
}

/**
 * Request interface for cancelling a booking from OpenAPI spec
 */
export interface CancelBookingRequest {
  cancellationReason: string
}

/**
 * Request interface for verifying documents from OpenAPI spec
 */
export interface VerifyDocumentsRequest {
  status: 'NOT_UPLOADED' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'VERIFIED' | 'REJECTED'
  rejectionReason?: string
  document?: 'DRIVER_LICENSE' | 'INSURANCE_CARD'
}

/**
 * Request interface for updating check-in-out detail from OpenAPI spec
 */
export interface UpdateCheckInOutDetailRequest {
  type: 'CHECK_IN' | 'CHECK_OUT'
  vehicleImages?: CheckInCheckOutImage[]
  odometerReading: number
  fuelTankLevel: number
}

/**
 * Request interface for sending messages from OpenAPI spec
 */
export interface SendMessageRequest {
  messageType: 'TEXT_AND_FILE' | 'SMART_ACTION_REQUEST_DOCUMENT_DRIVERLICENSE' | 'SMART_ACTION_REQUEST_DOCUMENT_INSURANCE' | 'SMART_ACTION_REQUEST_PHOTOS_CHECKIN' | 'SMART_ACTION_REQUEST_PHOTOS_CHECKOUT'
  message: MessageData
}

/**
 * Request interface for reacting to messages from OpenAPI spec
 */
export interface ReactionRequest {
  messageId: string
  emoji: string
}

/**
 * Message data interface from OpenAPI spec
 */
// export interface MessageData {
//   // OpenAPI spec shows this as empty object, extensible for future message types
//   [key: string]: string | number | boolean | null | undefined
// }
export interface MessageData {
  text?: string;
  files?: { id: string; relativePath: string; name: string }[];
  [key: string]: unknown; // allow any additional keys
}

import type { File } from './common.models'

// File interface imported from common.models.ts

/**
 * Check-in check-out image interface from OpenAPI spec
 */
export interface CheckInCheckOutImage {
  tag: 'INTERIOR_IMAGE' | 'EXTERIOR_IMAGE' | 'OTHER_IMAGE'
  file: File
}

/**
 * Vehicle data DTO from OpenAPI spec
 */
export interface VehicleDataDTO {
  vehicleImages: CheckInCheckOutImage[]
  odometerReading: number
  fuelTankLevel: number
}

/**
 * Check-in-out data DTO from OpenAPI spec
 */
export interface CheckInOutDataDTO {
  hostData?: VehicleDataDTO
  renterData?: VehicleDataDTO
}

/**
 * Check-in-out detail DTO from OpenAPI spec
 */
export interface CheckInOutDetailDTO {
  id?: string
  bookingId?: string
  checkInData?: CheckInOutDataDTO
  checkOutData?: CheckInOutDataDTO
}

/**
 * Insurance details DTO from OpenAPI spec
 */
export interface InsuranceDetailsDTO {
  insuranceDocument?: File
  insuranceCard?: File
  insuranceProvider?: string
  policyNumber?: string
  updatedAt?: string
  message?: string
  status?: 'NOT_UPLOADED' | 'PENDING' | 'APPROVED' | 'REJECTED'
}

/**
 * Driving license details DTO from OpenAPI spec
 */
export interface DrivingLicenseDetailsDTO {
  file?: File
  updatedAt?: string
  message?: string
  status?: 'NOT_UPLOADED' | 'PENDING' | 'APPROVED' | 'REJECTED'
}

/**
 * Booking document DTO from OpenAPI spec
 */
export interface BookingDocumentDTO {
  insuranceDetails?: InsuranceDetailsDTO
  drivingLicenseDetails?: DrivingLicenseDetailsDTO
}

/**
 * Booking notes from OpenAPI spec
 */
export interface BookingNotes {
  note?: string
  createdAt?: string
  createdBy?: string
}

/**
 * Geo coordinates DTO from OpenAPI spec
 */
export interface GeoCoordinatesDTO {
  lat: number
  lon: number
}

/**
 * Address DTO from OpenAPI spec
 */
export interface AddressDTO {
  id?: string
  address?: string
  pickupLocation?: GeoCoordinatesDTO
  zip?: string
  country?: string
  city?: string
  state?: string
  street?: string
}

/**
 * Duration info from OpenAPI spec
 */
export interface DurationInfo {
  startDate?: string
  endDate?: string
  days?: number
}

/**
 * Renter details DTO from OpenAPI spec
 */
export interface RenterDetailsDTO {
  id: string
  name?: string
  email?: string
  phone?: string
  joinedAt?: string
}

/**
 * Vehicle list DTO from OpenAPI spec
 */
export interface VehilceListDTO {
  id?: string
  make?: string
  model?: string
  modelYear?: number
  images?: File[]
  licensePlateNumber?: string
  vehicleStatus?: 'PUBLISHED' | 'READY_FOR_PUBLISH' | 'INACTIVE'
}

/**
 * Price breakup DTO from OpenAPI spec
 */
export interface PriceBreakupDTO {
  totalPriceInCents?: number
  platformFeeInCents?: number
  salesFeeInCents?: number
  minimumProtectionFeeInCents?: number
  taxableAmountInCents?: number
  totalDays?: number
  totalPriceBeforeDiscount?: number
  appliedDiscountPercentage?: number
}

/**
 * Booking action details DTO from OpenAPI spec
 */
export interface BookingActionDetailsDTO {
  action?: string
  actionAt?: string
}

/**
 * Booking detail response from OpenAPI spec
 */
export interface BookingDetailResponse {
  id?: string
  vehicle?: VehilceListDTO
  renter?: RenterDetailsDTO
  renterTotalTrips?: number
  businessProfileId?: string
  durationInfo?: DurationInfo
  status?: 'PENDING' | 'CONFIRMED' | 'ACTIVE' | 'CANCELLED' | 'COMPLETED' | 'REJECTED'
  cancellationReason?: string
  perDayRange?: number
  createdAt?: string
  updatedAt?: string
  createdBy?: string
  updatedBy?: string
  pickupLocation?: AddressDTO
  dropoffLocation?: AddressDTO
  priceBreakup?: PriceBreakupDTO
  bookingDocumentStatus?: 'NOT_UPLOADED' | 'PENDING' | 'APPROVED' | 'REJECTED'
  checkInOutDocument?: CheckInOutDetailDTO
  bookingDocument?: BookingDocumentDTO
  bookingActivityLogs?: BookingActionDetailsDTO[]
  bookingNotes?: BookingNotes[]
  chatId?: string
}

/**
 * Booking listing DTO from OpenAPI spec
 */
export interface BookingListingDTO {
  id?: string
  vehicle?: VehilceListDTO
  renter?: RenterDetailsDTO
  businessProfileId?: string
  durationInfo?: DurationInfo
  status?: 'PENDING' | 'CONFIRMED' | 'ACTIVE' | 'CANCELLED' | 'COMPLETED' | 'REJECTED'
  cancellationReason?: string
  perDayRange?: number
  createdAt?: string
  updatedAt?: string
  createdBy?: string
  updatedBy?: string
  pickupLocation?: AddressDTO
  priceBreakup?: PriceBreakupDTO
  documentStatus?: 'NOT_UPLOADED' | 'PENDING' | 'APPROVED' | 'REJECTED'
  actionButtonStatus?: 'MANAGE_TRIP' | 'REVIEW_DOCUMENTS' | 'REQUEST_DOCUMENTS' | 'VIEW_TRIP'
}

/**
 * Sort object from OpenAPI spec
 */
export interface SortObject {
  empty?: boolean
  sorted?: boolean
  unsorted?: boolean
}

/**
 * Pageable object from OpenAPI spec
 */
export interface PageableObject {
  offset?: number
  sort?: SortObject
  paged?: boolean
  pageNumber?: number
  pageSize?: number
  unpaged?: boolean
}

/**
 * Page booking listing DTO from OpenAPI spec
 */
export interface PageBookingListingDTO {
  totalElements?: number
  totalPages?: number
  first?: boolean
  last?: boolean
  size?: number
  content?: BookingListingDTO[]
  number?: number
  sort?: SortObject
  numberOfElements?: number
  pageable?: PageableObject
  empty?: boolean
}

/**
 * Chat data from OpenAPI spec
 */
export interface ChatData {
  messageId?: string
  source?: 'HOST' | 'CO_HOST' | 'RENTER'
  messageType?: 'TEXT_AND_FILE'
  message?: MessageData
  createdAt?: string
  createdBy?: string
}

/**
 * Chat DTO from OpenAPI spec
 */
export interface ChatDTO {
  readedMessages?: ChatData[]
  unreadMessages?: ChatData[]
  senderDetails?: {
    id?: string
    isOnline?: boolean
    lastSeen?: number | null
  }
}

/**
 * Multi value map for query parameters from OpenAPI spec
 */
export interface MultiValueMapStringString {
  [key: string]: string[]
}

/**
 * Pageable interface from OpenAPI spec
 */
export interface Pageable {
  page: number
  size: number
  sort?: string[]
}

// Legacy type aliases for backward compatibility
export type CancelBookingResponse = BookingDetailResponse
export type VerifyDocumentsResponse = BookingDetailResponse
export type BookingListResponse = PageBookingListingDTO 

export interface LastMessageDTO {
  text?: string
  source?: 'HOST' | 'CO_HOST' | 'RENTER'
  createdAt?: string
}

export interface ChatListingDTO {
  bookingId: string
  renterDetails: RenterDetailsDTO
  vehicleDetails: VehilceListDTO
  tripDuration: DurationInfo
  bookingStatus: 'PENDING' | 'CONFIRMED' | 'ACTIVE' | 'CANCELLED' | 'COMPLETED' | 'REJECTED'
  lastMessage: LastMessageDTO
  chatDTO: ChatDTO
  numberOfUnreadMessages: number
}

export interface PageChatListingDTO {
  totalElements: number
  totalPages: number
  first: boolean
  last: boolean
  size: number
  content: ChatListingDTO[]
  number: number
  sort?: SortObject
  numberOfElements: number
  pageable?: PageableObject
  empty: boolean
} 