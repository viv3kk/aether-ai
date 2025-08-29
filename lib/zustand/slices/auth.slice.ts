'use client'

import { StateCreator } from 'zustand'
import { VerifyOtpResponse } from '@/lib/services/api/models/auth.models'

/**
 * Auth state interface for the Zustand store
 */
export interface AuthState {
  // State
  authKey: string | null
  userId: string | null
  isAuthenticated: boolean
  otpRequestId: string | null
  isLoading: boolean
  error: string | null
  
  // Auth actions
  setAuthData: (data: VerifyOtpResponse) => void
  setOtpRequestId: (requestId: string) => void
  setLoading: (isLoading: boolean) => void
  setError: (error: string | null) => void
  clearAuth: () => void
}

/**
 * Initial auth state
 */
export const initialAuthState: Omit<AuthState, 'setAuthData' | 'setOtpRequestId' | 'setLoading' | 'setError' | 'clearAuth'> = {
  authKey: null,
  userId: null,
  isAuthenticated: false,
  otpRequestId: null,
  isLoading: true, // Start with loading to prevent UI flicker during hydration
  error: null,
}

/**
 * Auth state slice for the Zustand store
 */
export const createAuthSlice: StateCreator<AuthState> = (set) => ({
  ...initialAuthState,

  // Store authentication data after OTP verification
  setAuthData: (data) => set({
    authKey: data.authKey,
    userId: data.userId,
    isAuthenticated: true,
    isLoading: false,
    error: null,
  }),

  // Store OTP request ID for verification
  setOtpRequestId: (requestId) => set({
    otpRequestId: requestId,
  }),
  
  // Set loading state
  setLoading: (isLoading) => set({
    isLoading,
  }),
  
  // Set error message
  setError: (error) => set({
    error,
    isLoading: false,
  }),

  // Clear authentication data (logout)
  clearAuth: () => set({
    ...initialAuthState,
    isLoading: false, // Don't show loading indicator after logout
  }),
}) 