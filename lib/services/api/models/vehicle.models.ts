/**
 * Vehicle image interface
 */
export interface VehicleImage {
  id: string
  name: string
  relativePath: string
}

/**
 * Vehicle features interface
 */
export interface VehicleFeatures {
  accessible: boolean
  allWheelDrive: boolean
  androidAuto: boolean
  appleCarPlay: boolean
  auxInput: boolean
  backupCamera: boolean
  bikeRack: boolean
  blindSpotWarning: boolean
  bluetooth: boolean
  childSeat: boolean
  convertible: boolean
  gps: boolean
  heatedSeats: boolean
  keylessEntry: boolean
  petFriendly: boolean
  skiRack: boolean
  snowTires: boolean
  sunroof: boolean
  tollPass: boolean
  usbCharger: boolean
  usbInput: boolean
}

/**
 * Vehicle pricing interface
 */
export interface VehiclePricing {
  dailyPriceInCents: {
    [key: string]: number
  }
  basePriceInCents: number
  boostPricingInPercentage?: number
}

/**
 * Vehicle mileage interface
 */
export interface VehicleMileage {
  highwayInMiles: number
  cityInMiles: number
}

/**
 * Vehicle location interface
 */
export interface VehicleLocation {
  lat: number
  lon: number
}

/**
 * Audit time interface
 */
export interface AuditTimeDTO {
  createdAt: string
  updatedAt: string
}

/**
 * Host Vehicle interface - used for secure endpoints
 */
export interface Vehicle {
  id: string
  businessProfileId: string
  onboardingId: string
  make: string
  model: string
  modelYear: number
  trim: string
  vehicleType: string
  numberOfSeats: number | null
  transmissionType: string
  fuelType: string
  mileage: VehicleMileage
  pickupLocation: VehicleLocation
  images: VehicleImage[]
  vin: string
  licensePlateNumber: string
  licensePlateState: string
  description: string
  features: VehicleFeatures
  pricing: VehiclePricing
  vehicleStatus: string
  auditTimeDTO: AuditTimeDTO
}

/**
 * Vehicle list response interface for secure endpoints (paged)
 */
export interface SecureVehicleListResponse {
  content: Vehicle[]
  pageable: {
    pageNumber: number
    pageSize: number
    sort: {
      empty: boolean
      sorted: boolean
      unsorted: boolean
    }
    offset: number
    paged: boolean
    unpaged: boolean
  }
  last: boolean
  totalPages: number
  totalElements: number
  first: boolean
  size: number
  number: number
  sort: {
    empty: boolean
    sorted: boolean
    unsorted: boolean
  }
  numberOfElements: number
  empty: boolean
}

/**
 * Business Vehicle interface - used for business vehicle endpoints
 */
export interface BusinessVehicle {
  id: string
  make: string
  model: string
  modelYear: number
  trim?: string
  images: VehicleImage[]
  basePrice: number
  suggestedMarketPrice: number
  priceDelta: number
  tag: 'ABOVE_MARKET' | 'BELOW_MARKET' | 'MARKET_SMART'
  vehicleStatus: string
}

/**
 * Business vehicle list response interface (non-paged)
 */
export type BusinessVehicleListResponse = BusinessVehicle[]

/**
 * Business Vehicle Detail Pricing interface
 */
export interface BusinessVehicleDetailPricing {
  dailyPriceInCents: {
    [key: string]: number
  }
  basePriceInCents: number
  boostPricingInPercentage?: number
}

/**
 * Business Vehicle Details interface - used for single business vehicle details
 */
export interface BusinessVehicleDetails {
  id: string
  businessProfileId: string
  onboardingId: string
  make: string
  model: string
  modelYear: number
  trim: string | null
  vehicleType: string | null
  numberOfSeats: number | null
  transmissionType: string
  fuelType: string
  mileage: number | null
  address: {
    address: string
    pickupLocation: {
      lat: number
      lon: number
    }
    zip: string
    country: string
    city: string
    state: string
    street: string
  }
  images: VehicleImage[]
  vin: string
  licensePlateNumber: string
  licensePlateState: string
  description: string
  features: VehicleFeatures
  pricing: {
    dailyPriceInCents: {
      [key: string]: number
    }
    basePriceInCents: number
    boostPricingInPercentage: number
  }
  metaData: {
    suggestedPrice: number
    marketPriceRange: {
      from: number
      to: number
    }
    averageMarketPrice: number
    hostRank: number
    comparatorVehicles: Array<{
      title: string
      price: number
    }>
  }
  vehicleStatus: string
  auditTimeDTO: AuditTimeDTO
  occupancyPercentage: number
  earningForecastInCents: number
  earningForecastWithSuggestedPriceInCents: number
}

/**
 * Public Vehicle interface - used for public endpoints
 */
export interface PublicVehicle {
  id: string
  make: string
  model: string
  modelYear: number
  vehicleType: string
  numberOfSeats: number | null
  pickupLocation: VehicleLocation
  transmissionType: string
  fuelType: string
  mileage: VehicleMileage
  priceInCents: number // Daily price
  images: VehicleImage[]
}

/**
 * Public vehicle list response interface (non-paged)
 */
export type PublicVehicleListResponse = PublicVehicle[]

/**
 * Search parameter interfaces for public vehicle search
 */
export interface VehicleSearchParams {
  'dailyPrice-range'?: string
  'bookingDates-singleDateRange'?: string
  'location-nearTo'?: string
  'modelYear-range'?: string
  'fuelType-in'?: string
  'vehicleType-in'?: string
  'transmissionType-in'?: string
  'noOfSeats-gte'?: string
}

/**
 * User-friendly search options for public vehicle search
 */
export interface VehicleSearchOptions {
  location?: { lat: number; lon: number; radiusMeters?: number }
  fromEpoch?: number
  toEpoch?: number
  priceRange?: { min: number; max: number }
  modelYearRange?: { min: number; max: number }
  fuelTypes?: string[]
  vehicleTypes?: string[]
  transmissionTypes?: string[]
  minSeats?: number
}

/**
 * Request payload for updating a business vehicle's pricing
 */
export interface UpdateBusinessVehiclePricingRequest {
  pricing: {
    basePriceInCents: number
    dailyPriceInCents: Record<string, number>
  }
}

/**
 * Request payload for updating various aspects of a business vehicle
 */
export interface UpdateBusinessVehicleRequest {
  pricing?: {
    basePriceInCents?: number
    dailyPriceInCents?: Record<string, number>
    boostPricingInPercentage?: number
  }
  // Add other updatable fields here as needed, e.g.:
  // description?: string;
  // features?: Partial<VehicleFeatures>;
  // vehicleType?: string;
  // transmissionType?: string;
  // fuelType?: string;
}

/**
 * Request payload for updating business vehicle discounts
 */
export interface UpdateBusinessVehicleDiscountRequest {
  threeDaysDiscount: number
  oneWeekDiscount: number
  twoWeekDiscount: number
  threeWeekDiscount: number
  oneMonthDiscount: number
  twoMonthDiscount: number
  threeMonthDiscount: number
}

/**
 * Response from updating business vehicle discounts
 */
export interface BusinessVehicleDiscountResponse {
  id: string
  businessProfileId: string
  vehicleId: string
  threeDaysDiscount: number
  oneWeekDiscount: number
  twoWeekDiscount: number
  threeWeekDiscount: number
  oneMonthDiscount: number
  twoMonthDiscount: number
  threeMonthDiscount: number
  createdAt: string
  updatedAt: string
}

/**
 * Calendar-related interfaces for business vehicle management
 */

/**
 * Date range interface for blocked dates
 */
export interface DateRange {
  from: string
  to: string
}

/**
 * Blocked date interface
 */
export interface BlockedDate {
  id: string
  dateRange: DateRange
  blockReason: 'HOST' | 'MAINTENANCE' | 'SYSTEM'
  vehicleId: string
  blockReasonData?: {
    reason?: string
  }
}

/**
 * Business vehicle calendar item interface
 */
export interface BusinessVehicleCalendarItem {
  id: string
  make: string
  model: string
  modelYear: number
  image: VehicleImage
  vehicleStatus: string
  blockedDates: BlockedDate[] | null
}

/**
 * Business vehicle calendar response interface
 */
export type BusinessVehicleCalendarResponse = BusinessVehicleCalendarItem[]

/**
 * Block vehicle dates request interface
 */
export interface BlockVehicleDatesRequest {
  vehicleId: string
  dateRange: {
    from: number // Unix timestamp
    to: number   // Unix timestamp
  }
  blockReason: 'HOST' | 'MAINTENANCE' | 'SYSTEM'
  blockReasonData?: {
    reason?: string
  }
}

/**
 * Block vehicle dates response interface
 */
export interface BlockVehicleDatesResponse {
  id: string
  dateRange: DateRange
  blockReason: 'HOST' | 'MAINTENANCE' | 'SYSTEM'
  vehicleId: string
  blockReasonData?: {
    reason?: string
  }
}

/**
 * Unblock vehicle dates response interface
 */
export interface UnblockVehicleDatesResponse {
  id: string
  dateRange: DateRange
  blockReason: 'HOST' | 'MAINTENANCE' | 'SYSTEM'
  vehicleId: string
}

/**
 * Unblock vehicle dates request interface
 */
export interface UnblockVehicleDatesRequest {
  vehicleId: string
  blockedDateId: string
} 