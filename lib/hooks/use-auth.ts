'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { authService } from '@/lib/services/api/services/auth/auth.service'
import { useAppStore } from '@/lib/zustand/store-provider'
import { ApiError } from '@/lib/services/api/interceptors'
import type { StoreState } from '@/lib/zustand/store'
import { UserProfile } from '@/lib/services/api/models/user.models'

// Define query keys for caching and invalidation
export const AUTH_QUERY_KEYS = {
  profile: ['user', 'profile'],
}

/**
 * Custom hook for authentication operations
 * Integrates React Query with our auth service and Zustand store
 * Supports both token-based auth (via Zustand) and HttpOnly cookie auth (via backend)
 */
export function useAuth() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [phoneSubmitted, setPhoneSubmitted] = useState(false)
  
  // Get auth state and actions from Zustand
  const isAuthenticated = useAppStore((state: StoreState) => state.isAuthenticated)
  const setAuthData = useAppStore((state: StoreState) => state.setAuthData)
  const clearAuth = useAppStore((state: StoreState) => state.clearAuth)
  const setOtpRequestId = useAppStore((state: StoreState) => state.setOtpRequestId)
  const otpRequestId = useAppStore((state: StoreState) => state.otpRequestId)
  const setLoading = useAppStore((state: StoreState) => state.setLoading)
  const setError = useAppStore((state: StoreState) => state.setError)

  // Get memoized selector for setOnboardingId
  const setOnboardingId = useAppStore(useCallback(state => state.setOnboardingId, []))

  // Mutation for sending OTP
  const sendOtpMutation = useMutation({
    mutationFn: async ({ 
      mobileNumber, 
      languageCode = 'en' 
    }: { 
      mobileNumber: string
      languageCode?: string 
    }) => {
      setLoading(true)
      setError(null)
      try {
        return await authService.sendOtp(mobileNumber, languageCode)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to send OTP. Please try again.'
        setError(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    onSuccess: (requestId) => {
      setOtpRequestId(requestId)
      setPhoneSubmitted(true)
      setError(null)
    },
    onError: (error: Error) => {
      setError(error.message)
      setPhoneSubmitted(false)
    }
  })

  // Mutation for verifying OTP
  const verifyOtpMutation = useMutation({
    mutationFn: async ({ 
      otpRequestId, 
      otp 
    }: { 
      otpRequestId: string
      otp: string 
    }) => {
      setLoading(true)
      setError(null)
      try {
        return await authService.verifyOtp(otpRequestId, otp)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to verify OTP. Please try again.'
        setError(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    onSuccess: (data) => {
      // Set auth data in Zustand store
      setAuthData(data)
      setError(null)
      
      // Invalidate user profile query to trigger a fetch
      queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.profile })
      
      // Redirect to home page after successful login
      router.push('/')
    },
    onError: (error: Error) => {
      setError(error.message)
    }
  })

  // Query for user profile
  const userProfileQuery = useQuery({
    queryKey: AUTH_QUERY_KEYS.profile,
    queryFn: async () => {
      setLoading(true)
      try {
        const profile = await authService.getUserProfile()
        return profile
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
    // Enable if authenticated via token or cookies
    enabled: isAuthenticated,
    retry: 1
  })
  
  // Handle setting onboardingId when profile data changes
  useEffect(() => {
    if (userProfileQuery.data?.onboardingId) {
      console.log('Setting onboardingId from user profile:', userProfileQuery.data.onboardingId)
      setOnboardingId(userProfileQuery.data.onboardingId)
    }
  }, [userProfileQuery.data, setOnboardingId])

  // Memoized logout handler that works with both auth methods
  const handleLogout = useCallback(() => {
    // Clear cookies on server side (handled by the backend when request is made)
    // and clear the token from Zustand store
    authService.logout().then(() => {
      clearAuth()
      // Remove user profile from React Query cache
      queryClient.removeQueries({ queryKey: AUTH_QUERY_KEYS.profile })
      // Reset local state
      setPhoneSubmitted(false)
      // Redirect to login page
      router.push('/login')
    }).catch(error => {
      console.error('Error during logout:', error)
      // Even if server-side logout fails, clear client-side state
      clearAuth()
      queryClient.removeQueries({ queryKey: AUTH_QUERY_KEYS.profile })
      setPhoneSubmitted(false)
      router.push('/login')
    })
  }, [clearAuth, router, queryClient])

  // Memoized send OTP handler
  const handleSendOtp = useCallback((mobileNumber: string, languageCode = 'en') => {
    return sendOtpMutation.mutateAsync({ mobileNumber, languageCode })
  }, [sendOtpMutation])

  // Memoized verify OTP handler
  const handleVerifyOtp = useCallback((otpRequestId: string, otp: string) => {
    return verifyOtpMutation.mutateAsync({ otpRequestId, otp })
  }, [verifyOtpMutation])

  return {
    // Auth operations
    sendOtp: handleSendOtp,
    verifyOtp: handleVerifyOtp,
    logout: handleLogout,

    // User data
    user: userProfileQuery.data as UserProfile | undefined,
    
    // Status indicators
    isLoading: sendOtpMutation.isPending || verifyOtpMutation.isPending || userProfileQuery.isLoading,
    isError: sendOtpMutation.isError || verifyOtpMutation.isError || userProfileQuery.isError,
    error: sendOtpMutation.error || verifyOtpMutation.error || userProfileQuery.error,
    
    // Authentication status
    isAuthenticated,
    
    // OTP state
    phoneSubmitted,
    otpRequestId
  }
} 