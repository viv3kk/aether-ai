'use client'

import { useState, useRef, forwardRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { LocationData } from '@/lib/types/onboarding'
import { useOnboarding } from '@/lib/hooks/use-onboarding'
import { Loader2, MapPin, X } from 'lucide-react'
import { z } from 'zod'
import Autocomplete from 'react-google-autocomplete'

interface GooglePlaceResult {
  place_id: string
  formatted_address: string
  address_components: Array<{
    long_name: string
    short_name: string
    types: string[]
  }>
  geometry: {
    location: {
      lat: () => number
      lng: () => number
    }
  }
}

// Custom wrapper for Autocomplete to handle typing
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const GooglePlacesAutocomplete = forwardRef<HTMLInputElement, any>((props, ref) => (
  <Autocomplete
    ref={ref}
    {...props}
  />
))

GooglePlacesAutocomplete.displayName = 'GooglePlacesAutocomplete'

// Zod schema for location validation
const locationSchema = z.object({
  address: z.string().min(1, 'Address is required'),
  placeId: z.string().min(1, 'Please select a valid address'),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  pinCode: z.string().optional(),
  state: z.string().min(1, 'State is required'),
  zip: z.string().min(1, 'Zip code is required'),
  city: z.string().min(1, 'City is required'),
  street: z.string().min(1, 'Street is required')
})

export function StepLocation() {
  // Get onboarding data and methods from the hook
  const { 
    locationData, 
    saveLocation, 
    proceedToNextStep,
    isSavingLocation,
    locationError 
  } = useOnboarding()
  
  // Local state for selected location and validation
  const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(locationData || null)
  const [validationError, setValidationError] = useState('')
  const [inputValue, setInputValue] = useState(locationData?.address || '')
  const inputRef = useRef<HTMLInputElement>(null)
  
  // Effect to update local state when locationData changes
  useEffect(() => {
    if (locationData) {
      setSelectedLocation(locationData)
      setInputValue(locationData.address)
    }
  }, [locationData])
  
  // Handle location selection from autocomplete
  const handlePlaceSelect = (place: GooglePlaceResult) => {
    if (!place) return
    if (place && place.formatted_address) {
      try {
        // Extract address components
        const addressComponents = place.address_components || []
        
        // Helper function to get component by type
        const getComponent = (types: string[]) => {
          return addressComponents.find((component: any) =>  // eslint-disable-line @typescript-eslint/no-explicit-any
            types.some(type => component.types.includes(type))
          )
        }
        
        const location: LocationData = {
          address: place.formatted_address,
          placeId: place.place_id,
          lat: place.geometry?.location.lat(),
          lng: place.geometry?.location.lng(),
          state: getComponent(['administrative_area_level_1'])?.short_name || '',
          zip: getComponent(['postal_code'])?.long_name || '',
          city: getComponent(['locality', 'administrative_area_level_2'])?.long_name || '',
          street: getComponent(['route'])?.long_name || getComponent(['street_number', 'route'])?.long_name || ''
        }
        
        // Validate location data
        const result = locationSchema.safeParse(location)
        if (!result.success) {
          setValidationError(result.error.errors[0].message)
          setSelectedLocation(null)
          return
        }
        
        // Update selected location and clear errors
        setSelectedLocation(location)
        setValidationError('')
        setInputValue(location.address)
      } catch (error) {
        console.error('Error processing location data:', error)
        setValidationError('Failed to process location data')
        setSelectedLocation(null)
      }
    }
  }

  // Handle clear button click
  const handleClear = () => {
    setSelectedLocation(null)
    setInputValue('')
    setValidationError('')
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }

  // Handle continue button click
  const handleContinue = async () => {
    if (!selectedLocation) {
      setValidationError('Please select a valid location')
      return
    }

    try {
      await saveLocation(selectedLocation)
      proceedToNextStep()
    } catch (error) {
      console.error('Error saving location:', error)
    }
  }

  return (
    <div className="space-y-6 w-full max-w-xl mx-auto">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold">Where is your car located?</h2>
        <p className="text-gray-500">
          Enter the address where your car is typically parked
        </p>
      </div>
      
      <div className="relative">
        <GooglePlacesAutocomplete
          ref={inputRef}
          apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}
          onPlaceSelected={handlePlaceSelect}
          options={{
            types: ['address'],
            componentRestrictions: { country: "us" }
          }}
          value={inputValue}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            setInputValue(e.target.value)
          }}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 h-10 pr-10"
          placeholder="Search for address"
        />
        <div className="absolute inset-y-0 right-0 flex items-center pr-3">
          {isSavingLocation ? (
            <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
          ) : inputValue ? (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={handleClear}
              type="button"
            >
              <X className="h-4 w-4 text-gray-400" />
            </Button>
          ) : (
            <MapPin className="h-4 w-4 text-gray-400" />
          )}
        </div>
      </div>
      
      {(validationError || locationError) && (
        <div className="text-sm text-red-500 font-medium">
          {validationError || locationError}
        </div>
      )}
      
      <div className="pt-6 flex justify-end">
        <Button
          onClick={handleContinue}
          disabled={!selectedLocation || isSavingLocation}
          className="w-full md:w-auto"
        >
          {isSavingLocation ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            'Confirm Location'
          )}
        </Button>
      </div>
    </div>
  )
} 