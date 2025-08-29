/**
 * Types for vehicle onboarding flow
 */

/**
 * Enum for onboarding steps
 */
export enum OnboardingStep {
  LOCATION = 'LOCATION',
  VIN = 'VIN',
  VEHICLE_DETAILS = 'LICENSE_PLATE',
  IMAGE_UPLOADS = 'IMAGES'
}

/**
 * Location data for the location step
 */
export interface LocationData {
  address: string
  placeId?: string
  lat?: number
  lng?: number
  state?: string
  zip?: string
  city?: string
  street?: string
}

/**
 * VIN data type
 */
export interface VinData {
  vin: string
}

/**
 * Vehicle data type
 */
export interface VehicleData {
  make?: string
  model?: string
  modelYear?: string
  bodyType?: string
  trim?: string
}

/**
 * Vehicle details data type
 */
export interface VehicleDetailsData extends VehicleData {
  color?: string
}

/**
 * Image uploads data type
 */
export interface ImageUploadsData {
  images: string[]
}

/**
 * Union type of all possible data types by step
 */
export type OnboardingData = {
  location: LocationData
  vin: VinData
  vehicleDetails: VehicleDetailsData
  imageUploads: ImageUploadsData
} 