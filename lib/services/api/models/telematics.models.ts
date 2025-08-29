/**
 * Telematics data models for vehicle tracking and monitoring
 */

/**
 * Vehicle location information
 */
export interface VehicleLocation {
  currentLocation: GeoCoordinatesDTO
  address: string
}

/**
 * Geographic coordinates
 */
export interface GeoCoordinatesDTO {
  lat: number
  lon: number
}

/**
 * Trip details from telematics data
 */
export interface TripDetails {
  hardBrakingCount: number
  hardAccelerationCount: number
  distance: number
  tripDuration: number
  averageSpeed: number
  fuelConsumed: number
  milePerGallon: number
}

/**
 * Bouncie vehicle details from telematics
 */
export interface BouncieVehicleDetails {
  batteryStatus: string
  fuelLevel: number
  currentSpeed: number
  currentOdometer: number
  lastKnownLocation: VehicleLocation
  lastUpdated: string
}

/**
 * Vehicle overview telematics data
 */
export interface VehicleOverviewTelematicsData {
  vehicleId: string
  vehicleMake: string
  vehicleModel: string
  vehicleYear: number
  tripDetails: TripDetails
  lastBookedAt: string
  vehicleHealthScore: number
  bouncieVehicleDetails: BouncieVehicleDetails
}

/**
 * Vehicle details request parameters
 */
export interface VehicleDetailsRequest {
  vehicleId: string
  imei: string
}

/**
 * Trip details request parameters
 */
export interface TripDetailsRequest {
  vehicleId: string
  transactionId: string
  imei: string
}

/**
 * Vehicle overview request parameters
 */
export interface VehicleOverviewRequest {
  vehicleId: string
} 