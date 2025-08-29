'use client'

import { useMutation } from '@tanstack/react-query'
import { hostService } from '@/lib/services/api/services/host.service'
import { 
  StripeOnboardingRequest, 
  StripeOnboardingResponse 
} from '@/lib/services/api/endpoints/host.endpoints'
import { useCallback } from 'react'

// Define query keys for caching and invalidation
export const HOST_QUERY_KEYS = {
  stripeOnboarding: ['host', 'stripe-onboarding']
}

/**
 * Custom hook for Stripe onboarding with React Query
 */
export function useHostOnboarding() {
  // Initiate Stripe onboarding mutation
  const initiateStripeOnboardingMutation = useMutation<StripeOnboardingResponse, Error, StripeOnboardingRequest>({
    mutationFn: async (request: StripeOnboardingRequest) => {
      return hostService.initiateStripeOnboarding(request)
    }
  })

  // Create memoized handler
  const initiateStripeOnboarding = useCallback((request: StripeOnboardingRequest) => {
    return initiateStripeOnboardingMutation.mutateAsync(request)
  }, [initiateStripeOnboardingMutation])

  return {
    // Mutations
    initiateStripeOnboarding,
    
    // Loading states
    isInitiatingStripeOnboarding: initiateStripeOnboardingMutation.isPending,
    
    // Data
    stripeOnboardingResult: initiateStripeOnboardingMutation.data,
    
    // Errors
    stripeOnboardingError: initiateStripeOnboardingMutation.error?.message ?? null,
  }
} 