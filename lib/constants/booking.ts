/**
 * Booking-related constants
 * 
 * This file contains two types of constants:
 * 1. API Constants: Values that come from the backend API (based on OpenAPI spec)
 * 2. Local UI Constants: Values used only for client-side UI state management
 */

// ========================================
// API CONSTANTS (from OpenAPI spec)
// ========================================

/**
 * Document status constants (API)
 * These values come from the backend API
 */
export const DOCUMENT_STATUS = {
  NOT_UPLOADED: 'NOT_UPLOADED',
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED'
} as const

/**
 * Booking status constants (API)
 * These values come from the backend API
 */
export const BOOKING_STATUS = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  ACTIVE: 'ACTIVE',
  CANCELLED: 'CANCELLED',
  COMPLETED: 'COMPLETED',
  REJECTED: 'REJECTED'
} as const

/**
 * Action button status constants (API)
 * These values come from the backend API (OpenAPI spec)
 */
export const ACTION_BUTTON_STATUS = {
  MANAGE_TRIP: 'MANAGE_TRIP',
  REVIEW_DOCUMENTS: 'REVIEW_DOCUMENTS',
  REQUEST_DOCUMENTS: 'REQUEST_DOCUMENTS',
  VIEW_TRIP: 'VIEW_TRIP'
} as const

/**
 * Document type constants for verification (API)
 * These values are used in API requests
 */
export const DOCUMENT_TYPE = {
  DRIVER_LICENSE: 'DRIVER_LICENSE',
  INSURANCE_CARD: 'INSURANCE_CARD',
  INSURANCE_DOCUMENT: 'INSURANCE_DOCUMENT',
  SELFIE_VERIFICATION: 'SELFIE_VERIFICATION',
  STRIPE_IDENTITY: 'STRIPE_IDENTITY',
  RENTER_AGREEMENT: 'RENTER_AGREEMENT'
} as const

// ========================================
// LOCAL UI CONSTANTS (client-side only)
// ========================================

/**
 * Document section identifiers (local UI)
 * Used for organizing UI components
 */
export const DOCUMENT_SECTION = {
  DRIVER_LICENSE: 'driverLicense',
  INSURANCE: 'insurance'
} as const

// ========================================
// UI CONFIGURATION OBJECTS
// ========================================

/**
 * Document status display labels (based on API constants)
 */
export const DOCUMENT_STATUS_LABELS = {
  [DOCUMENT_STATUS.NOT_UPLOADED]: 'Not Uploaded',
  [DOCUMENT_STATUS.PENDING]: 'Pending',
  [DOCUMENT_STATUS.APPROVED]: 'Approved',
  [DOCUMENT_STATUS.REJECTED]: 'Rejected'
} as const

/**
 * Action button text labels (based on API constants)
 */
export const ACTION_BUTTON_LABELS = {
  [ACTION_BUTTON_STATUS.MANAGE_TRIP]: 'Manage Trip',
  [ACTION_BUTTON_STATUS.REVIEW_DOCUMENTS]: 'Review Documents',
  [ACTION_BUTTON_STATUS.REQUEST_DOCUMENTS]: 'Request Documents',
  [ACTION_BUTTON_STATUS.VIEW_TRIP]: 'View Trip'
} as const

/**
 * Document status color schemes for badges (based on API constants)
 */
export const DOCUMENT_STATUS_COLORS = {
  [DOCUMENT_STATUS.APPROVED]: {
    bg: 'bg-green-50',
    text: 'text-green-700',
    border: 'border-green-200',
    icon: 'text-green-600'
  },
  [DOCUMENT_STATUS.PENDING]: {
    bg: 'bg-yellow-50',
    text: 'text-yellow-700',
    border: 'border-yellow-200',
    icon: 'text-yellow-600'
  },
  [DOCUMENT_STATUS.REJECTED]: {
    bg: 'bg-red-50',
    text: 'text-red-700',
    border: 'border-red-200',
    icon: 'text-red-600'
  },
  [DOCUMENT_STATUS.NOT_UPLOADED]: {
    bg: 'bg-gray-50',
    text: 'text-gray-700',
    border: 'border-gray-200',
    icon: 'text-gray-600'
  }
} as const

/**
 * Action button style schemes (based on API constants)
 */
export const ACTION_BUTTON_STYLES = {
  [ACTION_BUTTON_STATUS.MANAGE_TRIP]: 'bg-blue-600 text-white hover:bg-blue-700',
  [ACTION_BUTTON_STATUS.REVIEW_DOCUMENTS]: 'bg-yellow-600 text-white hover:bg-yellow-700',
  [ACTION_BUTTON_STATUS.REQUEST_DOCUMENTS]: 'bg-orange-600 text-white hover:bg-orange-700',
  [ACTION_BUTTON_STATUS.VIEW_TRIP]: 'bg-gray-600 text-white hover:bg-gray-700'
} as const

// ========================================
// TYPE DEFINITIONS
// ========================================

/**
 * API Types (derived from API constants)
 * These are the canonical types - use these throughout the application
 */
export type DocumentStatus = typeof DOCUMENT_STATUS[keyof typeof DOCUMENT_STATUS]
export type BookingStatus = typeof BOOKING_STATUS[keyof typeof BOOKING_STATUS]  
export type ActionButtonStatus = typeof ACTION_BUTTON_STATUS[keyof typeof ACTION_BUTTON_STATUS]
export type DocumentType = typeof DOCUMENT_TYPE[keyof typeof DOCUMENT_TYPE]

/**
 * Local UI Types (derived from local UI constants)
 */
export type DocumentSection = typeof DOCUMENT_SECTION[keyof typeof DOCUMENT_SECTION] 