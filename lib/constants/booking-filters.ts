export interface FilterOption {
  value: string
  label: string
}

export interface FilterConfig {
  key: string
  label: string
  type: 'text' | 'select' | 'date-range' | 'number-range' | 'duration-range'
  placeholder?: string | { min: string; max: string }
  options?: FilterOption[]
  apiKey?: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  apiTransform?: (value: any) => any
  validation?: {
    required?: boolean
    min?: number
    max?: number
    pattern?: RegExp
  }
}

export interface BookingFiltersConfig {
  [key: string]: FilterConfig
}

// Booking Status Options
export const BOOKING_STATUS_OPTIONS: FilterOption[] = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'REJECTED', label: 'Rejected' },
]

// Document Status Options
export const DOCUMENT_STATUS_OPTIONS: FilterOption[] = [
  { value: 'NOT_UPLOADED', label: 'Not Uploaded' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
]

// Trip Duration Options
export const TRIP_DURATION_OPTIONS: FilterOption[] = [
  { value: '1-3', label: '1-3 days' },
  { value: '4-7', label: '4-7 days' },
  { value: '8-14', label: '8-14 days' },
  { value: '15-30', label: '15-30 days' },
  { value: '30+', label: '30+ days' },
]

// Filter Configuration
export const BOOKING_FILTERS_CONFIG: BookingFiltersConfig = {
  makeAndModel: {
    key: 'makeAndModel',
    label: 'Car Make & Model',
    type: 'text',
    placeholder: 'e.g., Audi, Toyota, Tesla...',
    apiKey: 'makeAndModel',
  },
  
  bookingStatus: {
    key: 'bookingStatus',
    label: 'Booking Status',
    type: 'select',
    options: [
      { value: 'All Statuses', label: 'All Statuses' },
      ...BOOKING_STATUS_OPTIONS,
    ],
    apiKey: 'bookingStatus',
    apiTransform: (value: string) => value === 'All Statuses' ? undefined : value,
  },
  
  documentStatus: {
    key: 'documentStatus',
    label: 'Document Status',
    type: 'select',
    options: [
      { value: 'All Document Statuses', label: 'All Document Statuses' },
      ...DOCUMENT_STATUS_OPTIONS,
    ],
    apiKey: 'bookingDocumentStatus',
    apiTransform: (value: string) => value === 'All Document Statuses' ? undefined : value,
  },
  
  tripDateRange: {
    key: 'tripDateRange',
    label: 'Trip Date Range',
    type: 'date-range',
    apiKey: 'bookingByStartDate-singleDateRange',
    apiTransform: (value: { startDate: string; endDate: string }) => {
      if (!value.startDate || !value.endDate) return undefined
      const startEpoch = Math.floor(new Date(value.startDate).getTime() / 1000)
      const endEpoch = Math.floor(new Date(value.endDate).getTime() / 1000)
      return `${startEpoch}-${endEpoch}`
    },
  },
  
  renterNameOrEmail: {
    key: 'renterNameOrEmail',
    label: 'Renter Name / Email',
    type: 'text',
    placeholder: 'Search by name or email...',
    apiKey: 'renterNameOrEmail',
  },
  
  tripDuration: {
    key: 'tripDuration',
    label: 'Trip Duration',
    type: 'select',
    options: [
      { value: 'Any Duration', label: 'Any Duration' },
      ...TRIP_DURATION_OPTIONS,
    ],
    apiKey: 'bookingDuration-range',
    apiTransform: (value: string) => value === 'Any Duration' ? undefined : value,
  },
  
  revenueRange: {
    key: 'revenueRange',
    label: 'Revenue Range',
    type: 'number-range',
    placeholder: { min: 'Min $', max: 'Max $' },
    apiKey: 'revenue-range', // This would need to be implemented on the backend
    validation: {
      min: 0,
    },
  },
  
  pickupLocation: {
    key: 'pickupLocation',
    label: 'Pickup Location',
    type: 'text',
    placeholder: 'Enter location coordinates...',
    apiKey: 'bookingByPickupLocation-nearTo',
    apiTransform: (value: string) => {
      // Expected format: "longitude,latitude,maxDistanceInMeters"
      // This would need to be implemented based on location input
      return value
    },
  },
}

// Default filter values
export const DEFAULT_BOOKING_FILTERS = {
  makeAndModel: '',
  bookingStatus: 'All Statuses',
  documentStatus: 'All Document Statuses',
  tripDateRange: { startDate: '', endDate: '' },
  renterNameOrEmail: '',
  tripDuration: 'Any Duration',
  revenueRange: { min: '', max: '' },
  pickupLocation: '',
}

// API Query Parameters Interface
export interface BookingFilterQueryParams {
  bookingStatus?: string
  makeAndModel?: string
  renterNameOrEmail?: string
  page?: number
  sort?: string
  'bookingByPickupLocation-nearTo'?: string
  'bookingByStartDate-singleDateRange'?: string
  bookingDocumentStatus?: string
  'bookingDuration-range'?: string
  'revenue-range'?: string
}

// Utility function to transform UI filters to API query parameters
export function transformFiltersToQueryParams(filters: Record<string, unknown>): BookingFilterQueryParams {
  const queryParams: BookingFilterQueryParams = {}
  
  Object.entries(BOOKING_FILTERS_CONFIG).forEach(([key, config]) => {
    const value = filters[key]
    if (!value || (typeof value === 'string' && value === '') || 
        (Array.isArray(value) && value.length === 0) ||
        (typeof value === 'object' && Object.values(value).every(v => !v))) {
      return
    }
    
    const apiKey = config.apiKey
    if (!apiKey) return
    
    const transformedValue = config.apiTransform ? config.apiTransform(value) : value
    if (transformedValue !== undefined) {
      queryParams[apiKey as keyof BookingFilterQueryParams] = transformedValue
    }
  })
  
  return queryParams
}

// Utility function to get filter options by key
export function getFilterOptions(key: string): FilterOption[] {
  return BOOKING_FILTERS_CONFIG[key]?.options || []
}

// Utility function to get filter config by key
export function getFilterConfig(key: string): FilterConfig | undefined {
  return BOOKING_FILTERS_CONFIG[key]
}

// Export all filter keys for type safety
export const FILTER_KEYS = Object.keys(BOOKING_FILTERS_CONFIG) as (keyof typeof BOOKING_FILTERS_CONFIG)[] 