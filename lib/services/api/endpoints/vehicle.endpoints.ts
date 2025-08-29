import { createApiService } from '../client/endpointFactory'
import { 
  Vehicle, 
  SecureVehicleListResponse, 
  PublicVehicleListResponse, 
  BusinessVehicleListResponse,
  BusinessVehicleDetails,
  UpdateBusinessVehiclePricingRequest,
  UpdateBusinessVehicleDiscountRequest,
  BusinessVehicleDiscountResponse,
  BusinessVehicleCalendarResponse,
  BlockVehicleDatesRequest,
  BlockVehicleDatesResponse,
  UnblockVehicleDatesRequest,
  UnblockVehicleDatesResponse
} from '../models/vehicle.models'
import { RequestOptions } from '../types'

/**
 * Vehicle endpoints for interacting with the API
 */
export const vehicleEndpoints = createApiService('', (endpoint, path) => ({
  /**
   * Get a list of vehicles with pagination and filtering (secure endpoint)
   * @param options Request options including query params for pagination
   * @returns Vehicle list response with pagination
   */
  getVehicles: endpoint<RequestOptions, SecureVehicleListResponse>(
    `${path}secure/vehicles`,
    'GET'
  ),

  /**
   * Get a vehicle by ID (secure endpoint)
   * @param id Vehicle ID
   * @param options Request options
   * @returns Vehicle details
   */
  getVehicleById: endpoint<RequestOptions, Vehicle>(
    `${path}secure/vehicles/{id}`,
    'GET'
  ),

  /**
   * Get public vehicles with filtering
   * @param options Request options including query params for filtering
   * @returns List of matching vehicles
   */
  getPublicVehicles: endpoint<RequestOptions, PublicVehicleListResponse>(
    `${path}public/vehicles`,
    'GET'
  ),

  /**
   * Get business vehicles with pagination (secure endpoint)
   * @param options Request options including query params for pagination
   * @returns Vehicle list response with pagination
   */
  getBusinessVehicles: endpoint<RequestOptions, BusinessVehicleListResponse>(
    `${path}secure/business/vehicles`,
    'GET'
  ),

  /**
   * Get business vehicle details by ID
   * @param id Vehicle ID
   * @returns Business vehicle details
   */
  getBusinessVehicleById: endpoint<{ id: string }, BusinessVehicleDetails>(
    `${path}secure/business/vehicles/{id}`,
    'GET'
  ),

  /**
   * Update business vehicle pricing
   * @param data Pricing data to update
   * @returns Updated business vehicle details
   */
  updateBusinessVehiclePricing: endpoint<UpdateBusinessVehiclePricingRequest, BusinessVehicleDetails>(
    `${path}secure/business/vehicles/{id}`,
    'PATCH'
  ),

  /**
   * Update business vehicle discounts
   * @param data Discount data to update
   * @returns Updated discount response
   */
  updateBusinessVehicleDiscount: endpoint<UpdateBusinessVehicleDiscountRequest, BusinessVehicleDiscountResponse>(
    `${path}secure/business/vehicles/{id}/discount`,
    'PUT'
  ),

  /**
   * Get business vehicle discounts by ID
   * @param id Vehicle ID
   * @returns Business vehicle discount details
   */
  getBusinessVehicleDiscount: endpoint<{ id: string }, BusinessVehicleDiscountResponse>(
    `${path}secure/business/vehicles/{id}/discount`,
    'GET'
  ),

  /**
   * Get business vehicle calendar with blocked dates
   * @param options Request options including query params for date range filtering
   * @returns Business vehicle calendar response with blocked dates
   */
  getBusinessVehicleCalendar: endpoint<RequestOptions, BusinessVehicleCalendarResponse>(
    `${path}secure/business/vehicles/calendar`,
    'GET'
  ),

  /**
   * Block vehicle dates
   * @param data Block dates request with vehicle ID and date range
   * @returns Blocked date response
   */
  blockVehicleDates: endpoint<BlockVehicleDatesRequest, BlockVehicleDatesResponse>(
    `${path}secure/vehicles/{vehicleId}/blocked-dates`,
    'POST'
  ),

  /**
   * Unblock vehicle dates (delete blocked date)
   * @param options Request options with vehicle ID and blocked date ID
   * @returns Unblocked date response
   */
  unblockVehicleDates: endpoint<UnblockVehicleDatesRequest, UnblockVehicleDatesResponse>(
    `${path}secure/vehicles/{vehicleId}/blocked-dates/{blockedDateId}`,
    'DELETE'
  ),
})) 