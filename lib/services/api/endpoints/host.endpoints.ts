import { createApiService } from '../client/endpointFactory'

/**
 * Types for host endpoints
 */

// Request/Response types for Stripe onboarding
export interface StripeOnboardingRequest {
  refreshUrl: string
  returnUrl: string
}

export interface StripeOnboardingResponse {
  onboardingUrl: string
}

/**
 * Host API endpoints
 * Provides methods for host-related operations
 */
export const hostEndpoints = createApiService('', (endpoint, path) => ({
  /**
   * Initiate Stripe onboarding for a host
   * @param data Object containing refresh and return URLs
   * @returns Promise with the Stripe onboarding URL
   */
  initiateStripeOnboarding: endpoint<StripeOnboardingRequest, StripeOnboardingResponse>(
    `${path}secure/business/onboarding`,
    'POST'
  )
})) 