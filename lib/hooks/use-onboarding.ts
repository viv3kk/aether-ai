'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAppStore } from '@/lib/zustand'
import { onboardingService } from '@/lib/services/api/services'
import { OnboardingStep, LocationData, VehicleData } from '@/lib/types/onboarding'
import { useCallback, useMemo } from 'react'
import { 
  LocationStepRequest, 
  VinStepRequest,
  ValidateVinResponse,
  LicensePlateStepRequest,
  ImageUploadsStepRequest,
  OnboardingInfoResponse
} from '@/lib/services/api/endpoints/onboarding.endpoints'

// Define query keys for caching and invalidation
export const ONBOARDING_QUERY_KEYS = {
  location: ['onboarding', 'location'],
  vin: ['onboarding', 'vin'],
  vehicleDetails: ['onboarding', 'vehicleDetails'],
  imageUploads: ['onboarding', 'imageUploads'],
  onboardingInfo: ['onboarding', 'info']
}

/**
 * Custom hook for onboarding operations with React Query
 * This combines the onboarding service with Zustand store and React Query
 */
export function useOnboarding() {
  const queryClient = useQueryClient()
  
  // Create memoized selectors for store methods
  const currentStep = useAppStore(useCallback(state => state.currentStep, []))
  const onboardingId = useAppStore(useCallback(state => state.onboardingId, []))
  const steps = useAppStore(useCallback(state => state.steps, []))
  const setStepData = useAppStore(useCallback(state => state.setStepData, []))
  const setOnboardingId = useAppStore(useCallback(state => state.setOnboardingId, []))
  const nextStep = useAppStore(useCallback(state => state.nextStep, []))
  const setLoading = useAppStore(useCallback(state => state.setLoading, []))
  const setError = useAppStore(useCallback(state => state.setError, []))

  // Function to fetch onboarding info
  const fetchVehicleOnboardingInfo = useCallback(async () => {
    if (!onboardingId) {
      console.log('No onboardingId available, skipping fetch')
      return null
    }
    
    try {
      setLoading(true)
      const data = await onboardingService.getOnboardingInfo(onboardingId)
      
      if (data && data.steps) {
        // Initialize store with fetched data from steps object
        if (data.steps.LOCATION) {
          setStepData(OnboardingStep.LOCATION, data.steps.LOCATION.data)
        }
        if (data.steps.VIN) {
          setStepData(OnboardingStep.VIN, data.steps.VIN.data)
        }
        if (data.steps.LICENSE_PLATE) {
          setStepData(OnboardingStep.VEHICLE_DETAILS, data.steps.LICENSE_PLATE.data)
        }
        if (data.steps.IMAGES) {
          setStepData(OnboardingStep.IMAGE_UPLOADS, data.steps.IMAGES.data)
        }
        setError(null)
      }
      
      return data
    } catch (error) {
      console.error('Error fetching onboarding info:', error)
      setError(error instanceof Error ? error.message : 'Failed to fetch onboarding info')
      return null
    } finally {
      setLoading(false)
    }
  }, [onboardingId, setStepData, setError, setLoading])

  // Save location mutation
  const saveLocationMutation = useMutation<OnboardingInfoResponse, Error, LocationData>({
    mutationFn: async (locationData: LocationData) => {
      setLoading(true)
      const request: LocationStepRequest = {
        step: OnboardingStep.LOCATION,
        country: "USA",
        state: locationData.state || "TEXAS",
        zip: locationData.zip || "",
        city: locationData.city || "",
        address: locationData.address,
        street: locationData.street || "",
        coordinates: {
          lat: locationData.lat || 0,
          lon: locationData.lng || 0
        }
      }
      return onboardingService.saveStepProgress(request, onboardingId || undefined)
    },
    onSuccess: (response, locationData) => {
      console.log('Location saved successfully:', response);
      
      // Extract onboardingId from response if available
      if (response && response.onboardingId) {
        console.log('Setting onboardingId from API response:', response.onboardingId);
        setOnboardingId(response.onboardingId);
      }
      
      // Update Zustand store
      setStepData(OnboardingStep.LOCATION, locationData)
      setError(null)
      
      // Invalidate location query to trigger a fetch
      queryClient.invalidateQueries({ queryKey: ONBOARDING_QUERY_KEYS.location })
    },
    onError: (error: Error) => {
      setError(error.message)
    },
    onSettled: () => {
      setLoading(false)
    }
  })

  // Save VIN mutation
  const saveVinMutation = useMutation<OnboardingInfoResponse, Error, { vin: string; vehicleData?: VehicleData }>({
    mutationFn: async ({ vin }: { vin: string; vehicleData?: VehicleData }) => {
      setLoading(true)
      
      if (!onboardingId) {
        throw new Error('Onboarding ID is required for VIN step')
      }
      
      console.log('Saving VIN data:', { vin, onboardingId });
      
      // Simplified request - only sending step and vin as required by the API
      const request: VinStepRequest = {
        step: OnboardingStep.VIN,
        vin
        // No vehicleData field needed in the API request
      }
      
      // Log the formatted request for debugging
      console.log('Formatted VIN request:', request, onboardingId);
      
      // Call API with onboardingId as query param
      return onboardingService.saveStepProgress(request, onboardingId)
    },
    onSuccess: (response, { vin }) => {
      console.log('VIN saved successfully:', response);
      
      // Extract onboardingId from response if available
      if (response && response.onboardingId) {
        console.log('Setting onboardingId from API response:', response.onboardingId);
        setOnboardingId(response.onboardingId);
      }
      
      // Update Zustand store
      setStepData(OnboardingStep.VIN, { vin })
      setError(null)
      
      // Invalidate VIN query to trigger a fetch
      queryClient.invalidateQueries({ queryKey: ONBOARDING_QUERY_KEYS.vin })
    },
    onError: (error: Error) => {
      console.error('Error saving VIN:', error);
      setError(error.message)
    },
    onSettled: () => {
      setLoading(false)
    }
  })

  // Save License Plate mutation
  const saveLicensePlateMutation = useMutation<OnboardingInfoResponse, Error, { 
    licensePlateNumber: string; 
    licensePlateState: string; 
    description?: string;
  }>({
    mutationFn: async ({ 
      licensePlateNumber, 
      licensePlateState, 
      description 
    }: { 
      licensePlateNumber: string; 
      licensePlateState: string; 
      description?: string;
    }) => {
      setLoading(true)
      
      if (!onboardingId) {
        throw new Error('Onboarding ID is required for License Plate step')
      }
      
      console.log('Saving License Plate data:', { 
        licensePlateNumber, 
        licensePlateState, 
        description, 
        onboardingId 
      });
      
      // Create request for LICENSE_PLATE step
      const request: LicensePlateStepRequest = {
        step: OnboardingStep.VEHICLE_DETAILS,
        licensePlateNumber,
        licensePlateState,
        description: description || ''
      }
      
      // Log the formatted request for debugging
      console.log('Formatted License Plate request:', request);
      
      // Call API with onboardingId as query param
      return onboardingService.saveStepProgress(request, onboardingId)
    },
    onSuccess: (response, data) => {
      console.log('License Plate saved successfully:', response);
      
      // Extract onboardingId from response if available
      if (response && response.onboardingId) {
        console.log('Setting onboardingId from API response:', response.onboardingId);
        setOnboardingId(response.onboardingId);
      }
      
      // Update Zustand store with license plate data
      setStepData(OnboardingStep.VEHICLE_DETAILS, {
        step: OnboardingStep.VEHICLE_DETAILS,
        licensePlateNumber: data.licensePlateNumber,
        licensePlateState: data.licensePlateState,
        description: data.description || ''
      })
      
      setError(null)
      
      // Invalidate vehicleDetails query to trigger a fetch
      queryClient.invalidateQueries({ queryKey: ONBOARDING_QUERY_KEYS.vehicleDetails })
    },
    onError: (error: Error) => {
      console.error('Error saving License Plate:', error);
      setError(error.message)
    },
    onSettled: () => {
      setLoading(false)
    }
  })

  // Validate VIN mutation
  const validateVinMutation = useMutation({
    mutationFn: async (vin: string) => {
      setLoading(true)
      return onboardingService.validateVin(vin)
    },
    onSuccess: (data) => {
      if (!data.valid) {
        setError(data.message || 'Invalid VIN')
      } else {
        setError(null)
      }
    },
    onError: (error: Error) => {
      setError(error.message)
    },
    onSettled: () => {
      setLoading(false)
    }
  })

  // Save Images mutation
  const saveImagesMutation = useMutation({
    mutationFn: async (imageData: {
      requiredImages: Array<{
        key: string;
        path: string;
      }>;
      optionalImages?: Array<{
        key: string;
        path: string;
      }>;
      onComplete?: () => void
    }) => {
      setLoading(true);
      if (!onboardingId) {
        throw new Error('Onboarding ID is required for Images step')
      }
      
      console.log('Saving images data:', {
        ...imageData,
        onboardingId
      });
      
      // Format the images array for the API request
      const allImages = [
        ...imageData.requiredImages.map(img => ({
          id: img.path.split('/').pop()?.split('.')[0] || '',
          relativePath: img.path,
          name: img.key
        })),
        ...(imageData.optionalImages || []).map(img => ({
          id: img.path.split('/').pop()?.split('.')[0] || '',
          relativePath: img.path,
          name: img.key
        }))
      ];
      
      // Create request for IMAGE_UPLOADS step
      const request: ImageUploadsStepRequest = {
        step: OnboardingStep.IMAGE_UPLOADS,
        images: allImages
      };
      
      // Log the formatted request for debugging
      console.log('Formatted Images request:', request);
      
      // Call API with onboardingId as query param
      return onboardingService.saveStepProgress(request, onboardingId);
    },
    onSuccess: (response, variables) => {
      console.log('Images saved successfully:', response);

      setError(null);
      // Invalidate imageUploads query to trigger a fetch
      queryClient.invalidateQueries({ queryKey: ONBOARDING_QUERY_KEYS.imageUploads });
      // Call onComplete callback if provided
      if (variables && typeof variables.onComplete === 'function') {
        variables.onComplete()
      }
    },
    onError: (error: Error) => {
      console.error('Error saving images:', error);
      setError(error.message);
    },
    onSettled: () => {
      setLoading(false);
    }
  });

  // Create memoized handlers
  const saveLocation = useCallback((locationData: LocationData) => {
    return saveLocationMutation.mutateAsync(locationData)
  }, [saveLocationMutation])

  const saveVin = useCallback((params: { vin: string; vehicleData?: VehicleData }) => {
    console.log('saveVin called with params:', {
      vin: params.vin,
      hasVehicleData: !!params.vehicleData,
      onboardingId: onboardingId || 'not provided'
    });
    return saveVinMutation.mutateAsync(params)
  }, [saveVinMutation, onboardingId])

  const saveLicensePlate = useCallback((params: { 
    licensePlateNumber: string; 
    licensePlateState: string; 
    description?: string;
  }) => {
    console.log('saveLicensePlate called with params:', {
      ...params,
      onboardingId: onboardingId || 'not provided'
    });
    return saveLicensePlateMutation.mutateAsync(params)
  }, [saveLicensePlateMutation, onboardingId])

  const validateVin = useCallback((vin: string): Promise<ValidateVinResponse> => {
    return validateVinMutation.mutateAsync(vin)
  }, [validateVinMutation])

  const proceedToNextStep = useCallback(() => {
    nextStep()
  }, [nextStep])

  const saveImages = useCallback((imageData: {
    requiredImages: Array<{
      key: string;
      path: string;
    }>;
    optionalImages?: Array<{
      key: string;
      path: string;
    }>;
    onComplete?: () => void
  }) => {
    return saveImagesMutation.mutateAsync(imageData);
  }, [saveImagesMutation]);

  // Memoize the return value to prevent unnecessary re-renders
  return useMemo(() => ({
    // Onboarding state
    currentStep,
    onboardingId,
    locationData: steps[OnboardingStep.LOCATION]?.data,
    vinData: steps[OnboardingStep.VIN]?.data,
    vehicleDetailsData: steps[OnboardingStep.VEHICLE_DETAILS]?.data,
    imageUploadsData: steps[OnboardingStep.IMAGE_UPLOADS]?.data,
    
    // API methods
    fetchVehicleOnboardingInfo,
    
    // Mutations
    saveLocation,
    saveVin,
    saveLicensePlate,
    validateVin,
    proceedToNextStep,
    saveImages,
    
    // State actions
    setOnboardingId,
    
    // Loading states
    isSavingLocation: saveLocationMutation.isPending,
    isSavingVin: saveVinMutation.isPending,
    isSavingLicensePlate: saveLicensePlateMutation.isPending,
    isValidatingVin: validateVinMutation.isPending,
    isSavingImages: saveImagesMutation.isPending,
    
    // Data
    locationValidationResult: saveLocationMutation.data,
    vinValidationResult: validateVinMutation.data,
    licensePlateResult: saveLicensePlateMutation.data,
    imagesResult: saveImagesMutation.data,
    
    // Errors
    locationError: saveLocationMutation.error?.message ?? null,
    vinError: saveVinMutation.error?.message ?? null,
    licensePlateError: saveLicensePlateMutation.error?.message ?? null,
    validationError: validateVinMutation.error?.message ?? null,
    imagesError: saveImagesMutation.error?.message ?? null,
  }), [
    currentStep,
    onboardingId,
    steps,
    saveLocation,
    saveVin,
    saveLicensePlate,
    validateVin,
    proceedToNextStep,
    setOnboardingId,
    saveLocationMutation.isPending,
    saveVinMutation.isPending,
    saveLicensePlateMutation.isPending,
    validateVinMutation.isPending,
    saveImagesMutation.isPending,
    saveLocationMutation.data,
    validateVinMutation.data,
    saveLicensePlateMutation.data,
    saveImagesMutation.data,
    saveLocationMutation.error?.message,
    saveVinMutation.error?.message,
    saveLicensePlateMutation.error?.message,
    validateVinMutation.error?.message,
    saveImagesMutation.error?.message,
    saveImages,
    fetchVehicleOnboardingInfo,
  ])
} 