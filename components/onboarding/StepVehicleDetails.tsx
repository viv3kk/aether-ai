'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { AutosizeTextarea } from '@/components/ui/autosize-textarea'
import { Label } from '@/components/ui/label'
import { SelectWithSearch } from '@/components/select-with-search'
import { useOnboarding } from '@/lib/hooks/use-onboarding'
import { usStates } from '@/lib/data/us-states'
import { 
  createVehicleDetailsSchema, 
  VehicleDetailsFormData, 
  isDev 
} from '@/lib/validation/license-plate-schema'
import { useAppStore } from '@/lib/zustand'
import { OnboardingStep } from '@/lib/types/onboarding'

export function StepVehicleDetails() {
  // Get saveLicensePlate from useOnboarding hook
  const { 
    saveLicensePlate, 
    vehicleDetailsData, 
    isSavingLicensePlate, 
    proceedToNextStep,
    licensePlateError 
  } = useOnboarding()
  
  // State for form values - ensure all values are defined strings
  const [formValues, setFormValues] = useState<VehicleDetailsFormData>({
    licensePlateNumber: '',
    licensePlateState: '',
    description: ''
  })
  
  // State for validation errors
  const [errors, setErrors] = useState<{
    licensePlateNumber?: string
    licensePlateState?: string
    description?: string
  }>({})
  
  // Update schema when state changes
  const [validationSchema, setValidationSchema] = useState(() => 
    createVehicleDetailsSchema(formValues.licensePlateState)
  )
  
  // Effect to update form values when vehicleDetailsData changes
  useEffect(() => {
    console.log('Vehicle details data:', vehicleDetailsData)
    if (vehicleDetailsData) {
      setFormValues({
        licensePlateNumber: vehicleDetailsData.licensePlateNumber || '',
        licensePlateState: vehicleDetailsData.licensePlateState || '',
        description: vehicleDetailsData.description || ''
      })
    }
  }, [vehicleDetailsData])
  
  // Update validation schema when state changes
  useEffect(() => {
    setValidationSchema(createVehicleDetailsSchema(formValues.licensePlateState))
  }, [formValues.licensePlateState])
  
  // Handle license plate input change
  const handleLicensePlateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase()
    setFormValues({
      ...formValues,
      licensePlateNumber: value
    })
    // Clear error when typing
    if (errors.licensePlateNumber) {
      setErrors({
        ...errors,
        licensePlateNumber: undefined
      })
    }
  }
  
  // Handle state selection
  const handleStateChange = (value: string) => {
    setFormValues({
      ...formValues,
      licensePlateState: value
    })
    // Clear error when selecting
    if (errors.licensePlateState) {
      setErrors({
        ...errors,
        licensePlateState: undefined
      })
    }
  }
  
  // Handle description change
  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setFormValues({
      ...formValues,
      description: e.target.value
    })
  }
  
  // Handle form submission
  const handleSubmit = async () => {
    try {
      // Validate form data using Zod
      const validationResult = validationSchema.safeParse(formValues)
      
      if (!validationResult.success) {
        // Map Zod errors to form errors
        const fieldErrors: Record<string, string> = {}
        validationResult.error.errors.forEach(error => {
          if (error.path) {
            fieldErrors[error.path[0] as string] = error.message
          }
        })
        setErrors(fieldErrors)
        return
      }
      
      // Clear any existing errors
      setErrors({})
      
      console.log('Saving vehicle details:', formValues)
      
      // Save vehicle details using the API through useOnboarding hook
      await saveLicensePlate({
        licensePlateNumber: formValues.licensePlateNumber,
        licensePlateState: formValues.licensePlateState,
        description: formValues.description
      })
      
      console.log('Vehicle details saved successfully!')
      
      // Explicitly call proceedToNextStep to ensure we move to the next step
      proceedToNextStep()
    } catch (error) {
      console.error('Error saving vehicle details:', error)
      
      // Show error message as alert
      if (!licensePlateError) {
        alert(error instanceof Error 
          ? error.message 
          : "Failed to save vehicle details. Please try again.")
      }
    }
  }
  
  const goToStep = useAppStore(state => state.goToStep)

  const handleBack = () => {
    goToStep(OnboardingStep.VIN)
  }
  
  return (
    <div className="space-y-6 w-full max-w-xl mx-auto">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold">Vehicle Details</h2>
        <p className="text-gray-500">
          Enter your vehicle&apos;s license plate information
        </p>
        {isDev && (
          <p className="text-xs text-amber-500 mt-1">
            Development mode: License plate validation is simplified
          </p>
        )}
      </div>
      
      <div className="space-y-4">
        {/* License Plate Input */}
        <div className="space-y-2">
          <Label htmlFor="licensePlate">License Plate Number</Label>
          <input
            id="licensePlate"
            type="text"
            value={formValues.licensePlateNumber}
            onChange={handleLicensePlateChange}
            placeholder="Enter license plate"
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 uppercase"
            maxLength={12}
          />
          {errors.licensePlateNumber && (
            <p className="text-sm text-red-500 font-medium">
              {errors.licensePlateNumber}
            </p>
          )}
        </div>
        
        {/* State Selection */}
        <div className="space-y-2">
          <SelectWithSearch
            options={usStates}
            label="State"
            placeholder="Select state"
            onValueChange={handleStateChange}
            value={formValues.licensePlateState}
            emptyMessage="No state matches your search"
          />
          {errors.licensePlateState && (
            <p className="text-sm text-red-500 font-medium">
              {errors.licensePlateState}
            </p>
          )}
        </div>
        
        {/* Description Textarea */}
        <div className="space-y-2">
          <Label htmlFor="description">Car Description (Optional)</Label>
          <AutosizeTextarea
            id="description"
            value={formValues.description}
            onChange={handleDescriptionChange}
            placeholder="Add any additional details about your vehicle"
            minHeight={80}
            maxHeight={200}
          />
        </div>
        
        {/* API Error Message */}
        {licensePlateError && (
          <div className="text-sm text-red-500 font-medium">
            {licensePlateError}
          </div>
        )}
      </div>
      
      <div className="pt-6 flex justify-between">
        <Button
          onClick={handleBack}
          variant="outline"
          disabled={isSavingLicensePlate}
        >
          Back
        </Button>
        
        <Button
          onClick={handleSubmit}
          disabled={isSavingLicensePlate}
        >
          {isSavingLicensePlate ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Saving...
            </>
          ) : (
            'Next'
          )}
        </Button>
      </div>
    </div>
  )
} 