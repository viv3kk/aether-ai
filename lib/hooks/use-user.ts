'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAppStore } from '@/lib/zustand/store-provider'
import { userService } from '@/lib/services/api/services/user.service'
import { ApiError } from '@/lib/services/api/interceptors'
import type { StoreState } from '@/lib/zustand/store'
import type { UpdateUserProfileRequest } from '@/lib/services/api/models/user.models'
import { UserRole } from '@/lib/services/api/models/auth.models'

/**
 * Hook for accessing and managing user profile data
 * Uses React Query for fetching and Zustand for state management
 */
export function useUser() {
  const queryClient = useQueryClient()
  // Get auth state from store
  const isAuthenticated = useAppStore((state: StoreState) => state.isAuthenticated)
  const setLoading = useAppStore((state: StoreState) => state.setLoading)
  const setError = useAppStore((state: StoreState) => state.setError)
  
  // Query for user profile
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['user', 'profile'],
    queryFn: async () => {
      setLoading(true)
      try {
        return await userService.getProfile()
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to fetch user profile.'
        setError(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    enabled: isAuthenticated, // Only run if user is authenticated
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
    retry: 1
  })

  // Mutation for updating user profile
  const updateProfileMutation = useMutation({
    mutationFn: async (data: UpdateUserProfileRequest) => {
      setLoading(true)
      try {
        return await userService.updateProfile(data)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to update user profile.'
        setError(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['user', 'profile'] })
    }
  })

  // Utility function to check if user is a host
  const isHost = () => {
    if (!data) return false
    return data.roles.some(roleObj => roleObj.role === UserRole.HOST)
  }
  
  return {
    profile: data,
    isLoading,
    isError,
    error,
    refetch,
    updateProfile: updateProfileMutation.mutate,
    isUpdating: updateProfileMutation.isPending,
    isHost,
    isAuthenticated
  }
} 