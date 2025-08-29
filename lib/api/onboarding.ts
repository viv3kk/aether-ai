/**
 * Re-export onboarding API service
 * This provides a convenient API entrypoint while using the service layer internally
 */
import { onboardingService } from '@/lib/services/api/services'

// Re-export methods from the service
export const {
  saveStepProgress,
  searchPlaces,
  getPlaceDetails,
  validateVin
} = onboardingService