import { createApiService } from '../client/endpointFactory'
import { 
  VehicleOverviewTelematicsData
} from '../models/telematics.models'
import { RequestOptions } from '../types'

/**
 * Telematics API endpoints for vehicle tracking and monitoring
 */
export const telematicsEndpoints = createApiService('/secure/telematics', (endpoint, path) => ({
  /**
   * Get vehicle telematics information
   * @param options Request options with vehicleId and imei parameters
   * @returns Vehicle telematics information from telematics system
   */
  getVehicleTelematicsInfo: endpoint<RequestOptions, VehicleOverviewTelematicsData>(
    `${path}/{vehicleId}/vehicle`,
    'GET'
  ),

  /**
   * Get trip telematics details from telematics
   * @param options Request options with vehicleId, transactionId, and imei parameters
   * @returns Trip telematics details from telematics system
   */
  getTripTelematicsDetails: endpoint<RequestOptions, VehicleOverviewTelematicsData>(
    `${path}/{vehicleId}/trip/{transactionId}`,
    'GET'
  ),

  /**
   * Get vehicle telematics overview data
   * @param options Request options with vehicleId parameter
   * @returns Vehicle telematics overview data
   */
  getVehicleTelematicsOverview: endpoint<RequestOptions, VehicleOverviewTelematicsData>(
    `${path}/{vehicleId}/overview`,
    'GET'
  )
})) 