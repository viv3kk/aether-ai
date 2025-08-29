/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'


import { createStore } from 'zustand/vanilla'
import { persist, createJSONStorage } from 'zustand/middleware'
import { AuthState, createAuthSlice, initialAuthState } from './slices/auth.slice'
import { UserState, createUserSlice, initialUserState } from './slices/user.slice'
import { 
  VehicleOnboardingState, 
  createVehicleOnboardingSlice, 
  initialVehicleOnboardingState 
} from './slices/vehicle-onboarding.slice'

// Define the combined store state
export interface StoreState extends AuthState, UserState, VehicleOnboardingState {}

// Define the initial state by combining slices
const defaultInitialState = {
  ...initialAuthState,
  ...initialUserState,
  ...initialVehicleOnboardingState,
}

// Create store factory function - returns a new store instance each time
export const createAppStore = (initialState = defaultInitialState) => {
  return createStore<StoreState>()(
    persist(
      (set, get, api) => ({
        // Initialize with provided state or defaults
        ...defaultInitialState,
        ...initialState,
        
        // Add auth slice with its actions
        ...createAuthSlice(
          set as any,   
          get as any,
          api as any
        ),
        
        // Add user slice with its actions
        ...createUserSlice(
          set as any,
          get as any,
          api as any
        ),
        
        // Add vehicle onboarding slice with its actions
        ...createVehicleOnboardingSlice(
          set as any,
          get as any,
          api as any
        ),
      }),
      {
        name: 'ht-web-storage',
        // Only persist auth-related fields
        // onboardingId comes from profile API
        // steps and completed state come from fetchVehicleOnboardingInfo
        partialize: (state) => ({
          authKey: state.authKey,
          userId: state.userId,
          isAuthenticated: state.isAuthenticated,
          currentStep: state.currentStep,
        }),
        // Use storage only on the client
        storage: typeof window !== 'undefined'
          ? createJSONStorage(() => localStorage)
          : {
              getItem: () => Promise.resolve(null),
              setItem: () => Promise.resolve(),
              removeItem: () => Promise.resolve(),
            },
        // Skip hydration in SSR, we'll handle it manually
        skipHydration: true,
      }
    )
  )
}

// Export type for the store
export type AppStore = ReturnType<typeof createAppStore> 