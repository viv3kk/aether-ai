'use client'

import { useContext } from 'react'
import { useStore } from 'zustand'
import { StoreContext } from '../store-provider'
import type { AuthState } from '../slices/auth.slice'
import type { StoreState } from '../store'

/**
 * Hook to access auth state from Zustand store
 * Uses selectors for optimal re-renders
 * 
 * @returns Auth state and actions
 */
export function useAuthStore<T>(selector: (state: AuthState) => T): T {
  const store = useContext(StoreContext)
  
  if (!store) {
    throw new Error('useAuthStore must be used within StoreProvider')
  }
  
  return useStore(store, state => selector(state as unknown as AuthState))
}

/**
 * Selectors for common auth state properties
 */
export const authSelectors = {
  // State selectors
  authKey: (state: StoreState) => state.authKey,
  userId: (state: StoreState) => state.userId,
  isAuthenticated: (state: StoreState) => state.isAuthenticated,
  otpRequestId: (state: StoreState) => state.otpRequestId,
  isLoading: (state: StoreState) => state.isLoading,
  error: (state: StoreState) => state.error,
  
  // Action selectors
  setAuth: (state: StoreState) => state.setAuthData,
  setOtpRequestId: (state: StoreState) => state.setOtpRequestId,
  setLoading: (state: StoreState) => state.setLoading,
  setError: (state: StoreState) => state.setError,
  clearAuth: (state: StoreState) => state.clearAuth
} 