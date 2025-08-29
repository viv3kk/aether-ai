'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useOnboarding } from '@/lib/hooks/use-onboarding'
import { OnboardingStep, VehicleData } from '@/lib/types/onboarding'
import { Loader2 } from 'lucide-react'
import { VinConfirmationModal } from './VinConfirmationModal'
import { z } from 'zod'
import { useAppStore } from '@/lib/zustand'

// Zod schema for VIN validation
const vinSchema = z.object({
  vin: z.string()
    .length(17, 'VIN must be exactly 17 characters')
    .regex(/^[A-HJ-NPR-Z0-9]{17}$/, 'VIN contains invalid characters (I, O, Q are not allowed)')
})

export function StepVin() {
  const { 
    vinData, 
    validateVin,
    saveVin,
    proceedToNextStep,
    isValidatingVin,
    vinError,
    isSavingVin
  } = useOnboarding()

  // const setCurrentStep = useAppStore(state => state.setCurrentStep)
  const goToStep = useAppStore(state => state.goToStep)

  const handleBack = () => {
    goToStep(OnboardingStep.LOCATION)
  }

  const [vin, setVin] = useState(vinData?.vin || '')
  const [validationError, setValidationError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [validatedVehicleData, setValidatedVehicleData] = useState<VehicleData | null>(null)
  
  // Handle input change
  const handleVinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVin = e.target.value.toUpperCase()
    setVin(newVin)
    setValidationError('')
  }
  
  // Handle validating the VIN
  const handleValidateVin = async () => {
    // Client-side validation using Zod
    const result = vinSchema.safeParse({ vin })
    if (!result.success) {
      setValidationError(result.error.errors[0].message)
      return
    }
    
    try {
      // Clear any previous errors
      setValidationError('')
      
      // Call VIN validation API via hook
      console.log('Validating VIN:', vin)
      const validationResult = await validateVin(vin)
      console.log('VIN validation result:', validationResult)
      
      // If we have a direct API response without the 'valid' field, wrap it
      if (!('valid' in validationResult) && 
          typeof validationResult === 'object' && 
          validationResult !== null && 
          'make' in validationResult) {
        console.log('Got direct API response, formatting it')
        
        // Cast the response to the correct type
        const apiResponse = validationResult as {
          make: string;
          model: string;
          modelYear: string;
          bodyType?: string;
          trim?: string;
        }
        
        setValidatedVehicleData({
          make: apiResponse.make,
          model: apiResponse.model,
          modelYear: apiResponse.modelYear,
          bodyType: apiResponse.bodyType || '',
          trim: apiResponse.trim || ''
        })
        setShowModal(true)
        return
      }
      
      if (validationResult.valid && validationResult.vehicleData) {
        console.log('Valid VIN with vehicle data')
        setValidatedVehicleData({
          make: validationResult.vehicleData.make,
          model: validationResult.vehicleData.model,
          modelYear: validationResult.vehicleData.modelYear,
          bodyType: validationResult.vehicleData.bodyType || '',
          trim: validationResult.vehicleData.trim || ''
        })
        setShowModal(true)
      } else if (validationResult.valid) {
        console.log('Valid VIN but no vehicle data')
        // Valid VIN but no vehicle data, show modal with empty data
        setValidatedVehicleData({
          make: 'Unknown',
          model: 'Unknown',
          modelYear: 'Unknown',
          bodyType: '',
          trim: ''
        })
        setShowModal(true)
      } else {
        console.log('Invalid VIN:', validationResult.message)
        setValidationError(validationResult.message || 'Invalid VIN')
      }
    } catch (error) {
      console.error('Error validating VIN:', error)
      setValidationError('Failed to validate VIN. Please check your input and try again.')
    }
  }
  
  // Handle confirming the VIN and proceeding
  const handleConfirmVin = async () => {
    try {
      console.log('Confirming VIN:', vin);
      
      // Save VIN according to API requirements - { "step": "VIN", "vin": "..." }
      // onboardingId is automatically handled by useOnboarding hook
      await saveVin({ 
        vin,
        vehicleData: validatedVehicleData || undefined
      });
    
      
      // On success, close modal and proceed
      setShowModal(false);
      proceedToNextStep();
    } catch (error) {
      console.error('Error saving VIN:', error);
      setValidationError('Failed to save VIN. Please try again.');
      setShowModal(false);
    }
  }

  return (
    <>
      <div className="space-y-6 w-full max-w-xl mx-auto">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold">Enter your vehicle&apos;s VIN</h2>
          <p className="text-gray-500">
            The Vehicle Identification Number (VIN) is a 17-character code unique to your vehicle
          </p>
        </div>
        
        <div className="space-y-1">
          <Input
            value={vin}
            onChange={handleVinChange}
            placeholder="Enter 17-character VIN"
            className="uppercase"
            maxLength={17}
          />
          <p className="text-xs text-gray-500">
            You can typically find the VIN on your vehicle registration, insurance card, or on the dashboard near the windshield
          </p>
        </div>
        
        {validationError && (
          <div className="text-sm text-red-500 font-medium">
            {validationError}
          </div>
        )}
        
        {vinError && (
          <div className="text-sm text-red-500 font-medium">
            {vinError}
          </div>
        )}
        
        <div className="pt-6 flex justify-between">
          <Button
            onClick={handleBack}
            variant="outline"
            disabled={isValidatingVin}
          >
            Back
          </Button>
          
          <Button
            onClick={handleValidateVin}
            disabled={vin.length !== 17 || isValidatingVin}
          >
            {isValidatingVin ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Validating...
              </>
            ) : (
              'Validate VIN'
            )}
          </Button>
        </div>
        
        {/* Test VINs suggestion */}
        <div className="mt-8 border-t pt-4">
          <p className="text-xs text-gray-500 mb-2">
            For testing, you can use one of the following VINs:
          </p>
          <div className="text-xs font-mono space-y-1 text-gray-600">
            <div className="p-1 bg-gray-50 rounded">4T1M11AK2LU500609 (Toyota Camry)</div>
            <div className="p-1 bg-gray-50 rounded">5YJSA1E47MF123456 (Tesla Model S)</div>
            <div className="p-1 bg-gray-50 rounded">WVWZZZ1JZXW123456 (VW Golf)</div>
          </div>
        </div>
      </div>
      
      {/* VIN Confirmation Modal */}
      <VinConfirmationModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleConfirmVin}
        vehicleData={validatedVehicleData}
        vin={vin}
        isLoading={isSavingVin}
      />
    </>
  )
} 