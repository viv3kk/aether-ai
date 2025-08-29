'use client'

// Export store provider and hooks
import { StoreProvider, useAppStore, useAuth, useUser } from './store-provider'
export { StoreProvider, useAppStore, useAuth, useUser }

// Export store types
export type { StoreState } from './store'
export type { AuthState } from './slices/auth.slice'
export type { UserState } from './slices/user.slice'
export type { VehicleOnboardingState } from './slices/vehicle-onboarding.slice'

// Export vehicle onboarding hook
// ... existing code ...

// Export onboarding types
export { OnboardingStep } from '@/lib/types/onboarding'

// Export selectors for common usage patterns
// These now need to select from the full state
export const useAuthState = useAuth
export const useUserProfile = () => useUser().profile
export const useIsAuthenticated = () => useAuth().isAuthenticated
export const useAuthLoading = () => useAuth().isLoading
export const useAuthToken = () => useAuth().authKey

// Export convenience hooks for vehicle onboarding
export const useCurrentStep = () => useAppStore(state => state.currentStep)
export const useLocationData = () => {
  const state = useAppStore(state => state.steps[state.currentStep])
  return state?.data
}
export const useVinData = () => {
  const state = useAppStore(state => state.steps[state.currentStep])
  return state?.data
}
export const useVehicleData = () => {
  const state = useAppStore(state => state.steps[state.currentStep])
  return state?.data
} 