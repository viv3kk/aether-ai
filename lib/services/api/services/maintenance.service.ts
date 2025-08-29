import { maintenanceEndpoints } from '../endpoints/maintenance.endpoints'
import type {
  MaintenanceDTO,
  CreateOrUpdateMaintenanceRequest,
  MarkMaintenanceAsCompletedRequest,
  MaintenanceRecordDTO,
  MaintenanceStatsDTO,
} from '../models/maintenance.models'
import { SuccessDTO } from '../models/common.models'
import { RequestOptions } from '../types'

/**
 * Maintenance service for handling vehicle maintenance operations
 */
export const maintenanceService = {
  /**
   * Get maintenance record by ID
   * @param vehicleId ID of the vehicle
   * @param maintenanceId ID of the maintenance record
   * @param options Additional request options
   * @returns Maintenance record details
   */
  async getMaintenanceById(
    vehicleId: string, 
    maintenanceId: string, 
    options?: RequestOptions
  ): Promise<MaintenanceDTO> {
    return maintenanceEndpoints.getMaintenanceById({
      ...options,
      params: { vehicleId, id: maintenanceId, ...options?.params }
    })
  },

  /**
   * Update maintenance record
   * @param vehicleId ID of the vehicle
   * @param maintenanceId ID of the maintenance record
   * @param data Maintenance update data
   * @param options Additional request options
   * @returns Updated maintenance record
   */
  async updateMaintenance(
    vehicleId: string,
    maintenanceId: string,
    data: CreateOrUpdateMaintenanceRequest,
    options?: RequestOptions
  ): Promise<MaintenanceDTO> {
    return maintenanceEndpoints.updateMaintenance(data, {
      ...options,
      params: { vehicleId, id: maintenanceId, ...options?.params }
    })
  },

  /**
   * Deactivate maintenance record
   * @param vehicleId ID of the vehicle
   * @param maintenanceId ID of the maintenance record
   * @param options Additional request options
   * @returns Success response
   */
  async deactivateMaintenance(
    vehicleId: string,
    maintenanceId: string,
    options?: RequestOptions
  ): Promise<SuccessDTO> {
    return maintenanceEndpoints.deactivateMaintenance({
      ...options,
      params: { vehicleId, id: maintenanceId, ...options?.params }
    })
  },

  /**
   * Get maintenance records for a vehicle
   * @param vehicleId ID of the vehicle
   * @param options Additional request options
   * @returns List of maintenance records for the vehicle
   */
  async getMaintenanceByVehicle(
    vehicleId: string,
    options?: RequestOptions
  ): Promise<MaintenanceDTO[]> {
    return maintenanceEndpoints.getMaintenanceByVehicle({
      ...options,
      params: { vehicleId, ...options?.params }
    })
  },

  /**
   * Create a new maintenance record
   * @param vehicleId ID of the vehicle
   * @param data Maintenance creation data
   * @param options Additional request options
   * @returns Created maintenance record
   */
  async createMaintenance(
    vehicleId: string,
    data: CreateOrUpdateMaintenanceRequest,
    options?: RequestOptions
  ): Promise<MaintenanceDTO> {
    return maintenanceEndpoints.createMaintenance(data, {
      ...options,
      params: { vehicleId, ...options?.params }
    })
  },

  /**
   * Get maintenance record history list
   * @param vehicleId ID of the vehicle
   * @param options Additional request options
   * @returns List of maintenance record history
   */
  async getMaintenanceRecordHistory(
    vehicleId: string,
    options?: RequestOptions
  ): Promise<MaintenanceRecordDTO[]> {
    return maintenanceEndpoints.getMaintenanceRecordHistory({
      ...options,
      params: { vehicleId, ...options?.params }
    })
  },

  /**
   * Mark maintenance record as completed
   * @param vehicleId ID of the vehicle
   * @param data Mark as completed request data
   * @param options Additional request options
   * @returns Success response
   */
  async markMaintenanceAsCompleted(
    vehicleId: string,
    data: MarkMaintenanceAsCompletedRequest,
    options?: RequestOptions
  ): Promise<SuccessDTO> {
    return maintenanceEndpoints.markMaintenanceAsCompleted(data, {
      ...options,
      params: { vehicleId, ...options?.params }
    })
  },

  /**
   * Get maintenance statistics
   * @param vehicleId ID of the vehicle
   * @param options Additional request options
   * @returns Maintenance statistics for the vehicle
   */
  async getMaintenanceStats(
    vehicleId: string,
    options?: RequestOptions
  ): Promise<MaintenanceStatsDTO> {
    return maintenanceEndpoints.getMaintenanceStats({
      ...options,
      params: { vehicleId, ...options?.params }
    })
  },

  /**
   * Get maintenance record history by ID
   * @param vehicleId ID of the vehicle
   * @param recordId ID of the maintenance record
   * @param options Additional request options
   * @returns Specific maintenance record history
   */
  async getMaintenanceRecordById(
    vehicleId: string,
    recordId: string,
    options?: RequestOptions
  ): Promise<MaintenanceRecordDTO> {
    return maintenanceEndpoints.getMaintenanceRecordById({
      ...options,
      params: { vehicleId, id: recordId, ...options?.params }
    })
  }
} 