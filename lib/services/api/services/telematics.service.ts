import { telematicsEndpoints } from '../endpoints/telematics.endpoints'
import { 
  VehicleOverviewTelematicsData
} from '../models/telematics.models'
import { RequestOptions } from '../types'

/**
 * Service for telematics-related operations
 */
export const telematicsService = {
  /**
   * Get vehicle telematics information from telematics system
   * @param vehicleId ID of the vehicle
   * @param imei IMEI number of the telematics device
   * @param options Additional request options
   * @returns Promise with vehicle telematics information
   */
  async getVehicleTelematicsInfo(
    vehicleId: string,
    imei: string,
    options?: RequestOptions
  ): Promise<VehicleOverviewTelematicsData> {
    console.log('TelematicsService - getVehicleTelematicsInfo - Vehicle ID:', vehicleId, 'IMEI:', imei)
    
    return await telematicsEndpoints.getVehicleTelematicsInfo({
      ...options,
      params: { 
        vehicleId,
        imei,
        ...options?.params 
      }
    })
  },

  /**
   * Get trip telematics details from telematics system
   * @param vehicleId ID of the vehicle
   * @param transactionId ID of the trip transaction
   * @param imei IMEI number of the telematics device
   * @param options Additional request options
   * @returns Promise with trip telematics details
   */
  async getTripTelematicsDetails(
    vehicleId: string,
    transactionId: string,
    imei: string,
    options?: RequestOptions
  ): Promise<VehicleOverviewTelematicsData> {
    console.log('TelematicsService - getTripTelematicsDetails - Vehicle ID:', vehicleId, 'Transaction ID:', transactionId, 'IMEI:', imei)
    
    return await telematicsEndpoints.getTripTelematicsDetails({
      ...options,
      params: { 
        vehicleId,
        transactionId,
        imei,
        ...options?.params 
      }
    })
  },

  /**
   * Get vehicle telematics overview data
   * @param vehicleId ID of the vehicle
   * @param options Additional request options
   * @returns Promise with vehicle telematics overview data
   */
  async getVehicleTelematicsOverview(
    vehicleId: string,
    options?: RequestOptions
  ): Promise<VehicleOverviewTelematicsData> {
    console.log('TelematicsService - getVehicleTelematicsOverview - Vehicle ID:', vehicleId)
    
    return await telematicsEndpoints.getVehicleTelematicsOverview({
      ...options,
      params: { 
        vehicleId,
        ...options?.params 
      }
    })
  }
} 