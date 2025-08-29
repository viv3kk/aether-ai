import { ApiError } from '../../interceptors'
import { 
  onboardingEndpoints, 
  SaveProgressRequest, 
  SearchPlacesResponse, 
  PlaceDetailsResponse,
  ValidateVinResponse,
  OnboardingInfoResponse
} from '../../endpoints/onboarding.endpoints'

/**
 * Vehicle Onboarding Service
 * Handles all API interactions for the vehicle onboarding flow
 */
export class OnboardingService {
  /**
   * Get onboarding information
   * @param onboardingId The onboarding ID
   * @returns Promise with onboarding information
   */
  async getOnboardingInfo(onboardingId: string): Promise<OnboardingInfoResponse> {
    try {
      console.log('Fetching onboarding info for ID:', onboardingId)
      const response = await onboardingEndpoints.getOnboardingInfo(onboardingId)({})
      console.log('Onboarding info response:', response)
      return response
    } catch (error) {
      console.error('Error getting onboarding info:', error)
      throw error instanceof ApiError 
        ? error 
        : new ApiError('Failed to get onboarding info', 500, 'ONBOARDING_INFO_FAILED')
    }
  }

  /**
   * Save progress for a specific onboarding step
   * @param request The step data to save
   * @param onboardingId Optional onboarding ID for tracking progress
   * @returns Promise that resolves when the data is saved
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async saveStepProgress(request: SaveProgressRequest, onboardingId?: string): Promise<any> {
    try {
      // Build the options object with query parameters if onboardingId is provided
      const options = onboardingId ? 
        { params: { onboardingId } } : 
        undefined;
      
      console.log('Saving onboarding progress:', { 
        step: request.step, 
        hasOnboardingId: !!onboardingId,
        requestUrl: `secure/vehicle/onboarding${onboardingId ? `?onboardingId=${onboardingId}` : ''}`,
        options
      });
      
      return await onboardingEndpoints.saveStepProgress(request, options);
    } catch (error) {
      console.error('Error saving step progress:', error)
      throw error instanceof ApiError 
        ? error 
        : new ApiError('Failed to save onboarding progress', 500, 'SAVE_PROGRESS_FAILED')
    }
  }

  /**
   * Search for places using Google Places API
   * @param query The search query
   * @returns Promise with search results
   */
  async searchPlaces(query: string): Promise<SearchPlacesResponse> {
    try {
      return await onboardingEndpoints.searchPlaces({ 
        params: { query }
      })
    } catch (error) {
      console.error('Error searching places:', error)
      throw error instanceof ApiError 
        ? error 
        : new ApiError('Failed to search places', 500, 'PLACES_SEARCH_FAILED')
    }
  }

  /**
   * Get place details using Google Places API
   * @param placeId The Google Places ID
   * @returns Promise with place details
   */
  async getPlaceDetails(placeId: string): Promise<PlaceDetailsResponse> {
    try {
      return await onboardingEndpoints.getPlaceDetails({ 
        params: { placeId } 
      })
    } catch (error) {
      console.error('Error getting place details:', error)
      throw error instanceof ApiError 
        ? error 
        : new ApiError('Failed to get place details', 500, 'PLACE_DETAILS_FAILED')
    }
  }

  /**
   * Validate VIN number
   * @param vin VIN number to validate
   * @returns Promise with validation result and vehicle info if available
   */
  async validateVin(vin: string): Promise<ValidateVinResponse> {
    try {
      const response = await onboardingEndpoints.validateVin({
        params: {
          id: vin.toString(),
          type: 'VIN'
        }
      })

      // Handle case where the API directly returns vehicle data without the 'valid' wrapper
      if (response && !('valid' in response) && typeof response === 'object' && 'make' in response) {
        console.log('Converting direct API response to ValidateVinResponse format')
        
        // Cast the response to the correct type
        const vehicleData = response as unknown as {
          make: string;
          model: string;
          modelYear: string;
          bodyType?: string;
          trim?: string;
        }
        
        // Convert to the expected format
        return {
          valid: true,
          vehicleData: {
            make: vehicleData.make,
            model: vehicleData.model,
            modelYear: vehicleData.modelYear,
            bodyType: vehicleData.bodyType,
            trim: vehicleData.trim
          }
        }
      }
      
      return response
    } catch (error) {
      console.error('Error validating VIN:', error)
      throw error instanceof ApiError 
        ? error 
        : new ApiError('Failed to validate VIN', 500, 'VIN_VALIDATION_FAILED')
    }
  }
}

// Export a singleton instance
export const onboardingService = new OnboardingService() 