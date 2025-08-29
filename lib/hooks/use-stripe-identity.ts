'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAppStore } from '@/lib/zustand/store-provider'
import { userService } from '@/lib/services/api/services/user.service'
import { ApiError } from '@/lib/services/api/interceptors'
import type { StoreState } from '@/lib/zustand/store'
import type { 
  StripeIdentityVerificationRequest,
  StripeIdentityVerificationResponse 
} from '@/lib/services/api/models/user.models'

/**
 * Hook for Stripe identity verification
 * Provides methods to create identity verification sessions
 */
export function useStripeIdentity() {
  const queryClient = useQueryClient()
  const setLoading = useAppStore((state: StoreState) => state.setLoading)
  const setError = useAppStore((state: StoreState) => state.setError)

  // Mutation for creating Stripe identity verification session
  const createVerificationMutation = useMutation({
    mutationFn: async (data: StripeIdentityVerificationRequest): Promise<StripeIdentityVerificationResponse> => {
      setLoading(true)
      try {
        return await userService.createIdentityVerification(data)
      } catch (err) {
        // Handle the error and set a user-friendly message
        const message = err instanceof ApiError
          ? err.message
          : 'Failed to create identity verification session.'
        setError(message)
        throw err
      } finally {
        setLoading(false)
      }
    },
    onSuccess: () => {
      // Invalidate user profile to refresh identity verification status
      queryClient.invalidateQueries({ queryKey: ['user', 'profile'] })
    }
  })

  return {
    createVerification: createVerificationMutation.mutate,
    createVerificationAsync: createVerificationMutation.mutateAsync,
    isCreatingVerification: createVerificationMutation.isPending,
    verificationError: createVerificationMutation.error,
    verificationData: createVerificationMutation.data,
    isVerificationSuccess: createVerificationMutation.isSuccess,
    resetVerification: createVerificationMutation.reset
  }
} 