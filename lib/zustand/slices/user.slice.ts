'use client'

import { StateCreator } from 'zustand'
import { UserProfile } from '@/lib/services/api/models/user.models'

/**
 * User state interface for the Zustand store
 */
export interface UserState {
  // State
  profile: UserProfile | null
  isLoading: boolean
  error: string | null
  
  // User actions
  setProfile: (profile: UserProfile) => void
  clearProfile: () => void
  setLoading: (isLoading: boolean) => void
  setError: (error: string | null) => void
}

/**
 * Initial user state
 */
export const initialUserState: Omit<UserState, 'setProfile' | 'clearProfile' | 'setLoading' | 'setError'> = {
  profile: null,
  isLoading: false,
  error: null,
}

/**
 * User state slice for the Zustand store
 */
export const createUserSlice: StateCreator<UserState> = (set) => ({
  ...initialUserState,

  // Set user profile
  setProfile: (profile) => set({
    profile,
    isLoading: false,
    error: null,
  }),

  // Clear user profile
  clearProfile: () => set({
    profile: null,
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
}) 