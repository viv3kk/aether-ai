import { createApiService } from '../client/endpointFactory'
import {
  MaintenanceDTO,
  CreateOrUpdateMaintenanceRequest,
  MarkMaintenanceAsCompletedRequest,
  MaintenanceRecordDTO,
  MaintenanceStatsDTO,
} from '../models/maintenance.models'
import { SuccessDTO } from '../models/common.models'
import { RequestOptions } from '../types'

/**
 * Maintenance API endpoints
 */
export const maintenanceEndpoints = createApiService('/secure/vehicle', (endpoint, path) => ({
  /**
   * Get maintenance record by ID
   * @param options Request options with vehicleId and maintenance ID parameters
   * @returns Maintenance record details
   */
  getMaintenanceById: endpoint<RequestOptions, MaintenanceDTO>(
    `${path}/{vehicleId}/maintenance/{id}`,
    'GET'
  ),

  /**
   * Update maintenance record
   * @param data Maintenance update request data
   * @param options Request options with maintenance ID parameter
   * @returns Updated maintenance record
   */
  updateMaintenance: endpoint<CreateOrUpdateMaintenanceRequest, MaintenanceDTO>(
    `${path}/{vehicleId}/maintenance/{id}`,
    'PUT'
  ),

  /**
   * Deactivate maintenance record
   * @param options Request options with maintenance ID parameter
   * @returns Success response
   */
  deactivateMaintenance: endpoint<RequestOptions, SuccessDTO>(
    `${path}/{vehicleId}/maintenance/{id}`,
    'DELETE'
  ),

  /**
   * Get maintenance records for a vehicle
   * @param options Request options with vehicleId parameter
   * @returns List of maintenance records for the vehicle
   */
  getMaintenanceByVehicle: endpoint<RequestOptions, MaintenanceDTO[]>(
    `${path}/{vehicleId}/maintenance`,
    'GET'
  ),

  /**
   * Create a new maintenance record
   * @param data Maintenance creation request data
   * @param options Request options with vehicleId parameter
   * @returns Created maintenance record
   */
  createMaintenance: endpoint<CreateOrUpdateMaintenanceRequest, MaintenanceDTO>(
    `${path}/{vehicleId}/maintenance`,
    'POST'
  ),

  /**
   * Get maintenance record history list
   * @param options Request options with vehicleId parameter
   * @returns List of maintenance record history
   */
  getMaintenanceRecordHistory: endpoint<RequestOptions, MaintenanceRecordDTO[]>(
    `${path}/{vehicleId}/maintenance-records`,
    'GET'
  ),

  /**
   * Mark maintenance record as completed
   * @param data Mark as completed request data
   * @param options Request options with vehicleId parameter
   * @returns Success response
   */
  markMaintenanceAsCompleted: endpoint<MarkMaintenanceAsCompletedRequest, SuccessDTO>(
    `${path}/{vehicleId}/maintenance-records`,
    'POST'
  ),

  /**
   * Get maintenance statistics
   * @param options Request options with vehicleId parameter
   * @returns Maintenance statistics for the vehicle
   */
  getMaintenanceStats: endpoint<RequestOptions, MaintenanceStatsDTO>(
    `${path}/{vehicleId}/maintenance/stats`,
    'GET'
  ),

  /**
   * Get maintenance record history by ID
   * @param options Request options with maintenance record ID parameter
   * @returns Specific maintenance record history
   */
  getMaintenanceRecordById: endpoint<RequestOptions, MaintenanceRecordDTO>(
    `${path}/{vehicleId}/maintenance-records/{id}`,
    'GET'
  )
})) 