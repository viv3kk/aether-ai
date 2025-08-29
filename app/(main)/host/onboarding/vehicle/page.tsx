'use client'

import { useEffect, useState } from 'react'
import { useAppStore, useCurrentStep } from '@/lib/zustand'
import { useOnboarding } from '@/lib/hooks/use-onboarding'
import { useAuth } from '@/lib/hooks'
import { OnboardingStep } from '@/lib/types/onboarding'
import { StepLocation, StepVin, StepVehicleDetails, StepImageUpload } from '@/components/onboarding'
import { VehicleStepper } from '@/components/onboarding/VehicleStepper'
import { Loader2 } from 'lucide-react'
import { VehicleUploadCongratsModal } from '@/components/onboarding/VehicleUploadCongratsModal'
import { StripeOnboardingModal } from '@/components/host/StripeOnboardingModal'

export default function VehicleOnboardingPage() {
  const currentStep = useCurrentStep()
  const initializeFromApi = useAppStore(state => state.initializeFromApi)
  const onboardingId = useAppStore(state => state.onboardingId)
  const resetOnboarding = useAppStore(state => state.resetOnboarding)
  const { fetchVehicleOnboardingInfo } = useOnboarding()
  const { user, isLoading: isLoadingProfile } = useAuth()
  
  // Modal state at parent level
  const [showCongratsModal, setShowCongratsModal] = useState(false)
  const [showStripeModal, setShowStripeModal] = useState(false)
  
  // Debug modals
  useEffect(() => {
    console.log('Parent modals state:', { showCongratsModal, showStripeModal })
  }, [showCongratsModal, showStripeModal])

  // Initialize onboarding data after profile is loaded
  useEffect(() => {
    const initializeOnboarding = async () => {
      try {
        // Wait for profile to load
        if (isLoadingProfile) return
        // If onboardingId exists, fetch existing data
        if (onboardingId) {
          console.log('Fetching existing onboarding data:', onboardingId)
          await fetchVehicleOnboardingInfo()
        }
      } catch (error) {
        console.error('Error initializing onboarding:', error)
      }
    }

    initializeOnboarding()
    // eslint-disable-next-line  react-hooks/exhaustive-deps
  }, [fetchVehicleOnboardingInfo, initializeFromApi, onboardingId, user])

  // Show loading state while profile is being fetched
  if (isLoadingProfile) {
    return (
      <div className="container mx-auto px-4 py-24 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
      </div>
    )
  }

  const renderStep = () => {
    if (!currentStep) {
      console.warn('No current step available')
      return null
    }

    switch (currentStep) {
      case OnboardingStep.LOCATION:
        return <StepLocation />
      case OnboardingStep.VIN:
        return <StepVin />
      case OnboardingStep.VEHICLE_DETAILS:
        return <StepVehicleDetails />
      case OnboardingStep.IMAGE_UPLOADS:
        return <StepImageUpload onSuccess={() => setShowCongratsModal(true)} />
      default:
        console.warn(`Unknown step: ${currentStep}`)
        return null
    }
  }

  return (
    <>
      <div className="container mx-auto px-4 py-24">
        <VehicleStepper />
        <div className="mt-8">
          {renderStep()}
        </div>
      </div>
      
      {/* Modals at the root level */}
      <VehicleUploadCongratsModal
        isOpen={showCongratsModal}
        onClose={() => {
          setShowCongratsModal(false)
          resetOnboarding()
        }}
        onContinue={() => {
          setShowCongratsModal(false)
          resetOnboarding()
          setShowStripeModal(true)
        }}
      />
      
      <StripeOnboardingModal 
        isOpen={showStripeModal}
        onClose={() => setShowStripeModal(false)}
      />
    </>
  )
} 