'use client'

import { StateCreator } from 'zustand'
import { 
  OnboardingStep, 
} from '@/lib/types/onboarding'

export interface StepData {
  completed: boolean
  step: OnboardingStep
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any
}

/**
 * Vehicle onboarding state interface for the Zustand store
 */
export interface VehicleOnboardingState {
  // Current step
  currentStep: OnboardingStep
  
  // Onboarding ID
  onboardingId: string | null
  
  // Form data
  steps: {
    [key in OnboardingStep]?: StepData
  }
  
  // Overall completion status
  completed: boolean
  
  // Loading states
  isLoading: boolean
  error: string | null
  
  // Methods for step navigation
  nextStep: () => void
  previousStep: () => void
  goToStep: (step: OnboardingStep) => void
  
  // Methods for data management
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setStepData: (step: OnboardingStep, data: any) => void
  setStepCompleted: (step: OnboardingStep, completed: boolean) => void
  
  // Set onboarding ID
  setOnboardingId: (id: string | null) => void
  
  // Reset
  resetOnboarding: () => void
  
  // Loading/error state
  setLoading: (isLoading: boolean) => void
  setError: (error: string | null) => void

  // Initialize from API response
  initializeFromApi: (data: {
    onboardingId: string
    steps: {
      [key: string]: StepData
    }
    completed: boolean
  }) => void
}

/**
 * Initial onboarding state
 */
export const initialVehicleOnboardingState: Omit<
  VehicleOnboardingState, 
  'nextStep' | 'previousStep' | 'goToStep' | 'setStepData' | 'setStepCompleted' | 
  'setOnboardingId' | 'resetOnboarding' | 'setLoading' | 'setError' | 'initializeFromApi'
> = {
  currentStep: OnboardingStep.LOCATION,
  onboardingId: null,
  steps: {},
  completed: false,
  isLoading: false,
  error: null
}

/**
 * Step order for navigation
 */
const STEP_ORDER = [
  OnboardingStep.LOCATION,
  OnboardingStep.VIN,
  OnboardingStep.VEHICLE_DETAILS,
  OnboardingStep.IMAGE_UPLOADS
]

/**
 * Vehicle onboarding state slice for the Zustand store
 */
export const createVehicleOnboardingSlice: StateCreator<VehicleOnboardingState> = (set, get) => ({
  ...initialVehicleOnboardingState,

  // Navigate to next step if available
  nextStep: () => {
    const { currentStep } = get()
    const currentIndex = STEP_ORDER.indexOf(currentStep)
    
    if (currentIndex < STEP_ORDER.length - 1) {
      set({ currentStep: STEP_ORDER[currentIndex + 1] })
    }
  },

  // Navigate to previous step if available
  previousStep: () => {
    const { currentStep } = get()
    const currentIndex = STEP_ORDER.indexOf(currentStep)
    
    if (currentIndex > 0) {
      set({ currentStep: STEP_ORDER[currentIndex - 1] })
    }
  },

  // Go to a specific step
  goToStep: (step) => {
    set({ currentStep: step })
  },

  // Set data for a specific step
  setStepData: (step, data) => {
    set((state) => ({
      steps: {
        ...state.steps,
        [step]: {
          ...state.steps[step],
          step,
          data
        }
      }
    }))
  },

  // Set completed status for a specific step
  setStepCompleted: (step, completed) => {
    set((state) => ({
      steps: {
        ...state.steps,
        [step]: {
          ...state.steps[step],
          completed
        }
      }
    }))
  },

  // Set onboarding ID
  setOnboardingId: (id) => {
    console.log('Setting onboardingId:', id)
    set({ onboardingId: id })
  },

  // Reset onboarding to initial state
  resetOnboarding: () => {
    set(initialVehicleOnboardingState)
  },
  
  // Set loading state
  setLoading: (isLoading) => {
    set({ isLoading })
  },
  
  // Set error message
  setError: (error) => {
    set({ error })
  },

  // Initialize from API response
  initializeFromApi: (data) => {
    const { onboardingId, steps = {}, completed = false } = data
    
    // Find the first incomplete step
    const firstIncompleteStep = steps && Object.entries(steps).find(
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      ([_, stepData]) => stepData && !stepData.completed
    )?.[0] as OnboardingStep

    set({
      onboardingId,
      steps: steps || {},
      completed,
      currentStep: firstIncompleteStep || OnboardingStep.LOCATION,
      isLoading: false,
      error: null
    })
  }
}) 