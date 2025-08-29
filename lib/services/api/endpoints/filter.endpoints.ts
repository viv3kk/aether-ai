import { createApiService } from '../client/endpointFactory'
import { FilterResponse } from '../models/filter.models'

/**
 * Endpoints for filter operations
 */
export const filterEndpoints = createApiService('', (endpoint, path) => ({
  /**
   * Get public vehicle filters
   * @returns Array of filter definitions
   */
  getPublicVehicleFilters: endpoint<void, FilterResponse>(
    `${path}public/filter/PUBLIC_VEHICLE_FILTERS`,
    'GET'
  )
})) 