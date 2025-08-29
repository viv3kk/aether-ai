import { filterEndpoints } from '../endpoints/filter.endpoints'
import { FilterDefinition, FilterResponse } from '../models/filter.models'
import { RequestOptions } from '../types'

/**
 * Service for filter-related operations
 */
export const filterService = {
  /**
   * Get public vehicle filters
   * @param options Optional request options
   * @returns Promise resolving to filter definitions with added customKeyName
   */
  async getPublicVehicleFilters(options?: RequestOptions): Promise<FilterResponse> {
    // Fetch filter definitions from API
    const filterDefinitions = await filterEndpoints.getPublicVehicleFilters(undefined, options || {})
        
    // Add customKeyName to each filter definition
    const enhancedDefinitions = filterDefinitions.map((filter: FilterDefinition) => ({
      ...filter,
      customKeyName: `${filter.keyName}${filter.keySuffix}`
    }))
        
    return enhancedDefinitions
  }
} 