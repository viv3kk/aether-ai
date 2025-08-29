'use client'

import { useState, useEffect, Suspense, createContext, useContext } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { DateTimePicker } from '@/components/ui/date-time-picker'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Slider } from '@/components/ui/slider'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { Filter as FilterIcon, MapPin } from 'lucide-react'
import { useFilters } from '@/lib/hooks/use-filter'
import { PublicVehicle } from '@/lib/services/api/models/vehicle.models'
import { CheckboxFilterOption } from '@/lib/services/api/models/filter.models'
import { useVehicleSearch } from '@/lib/hooks/use-vehicle-search'
import { useVehicleUIStore } from '@/lib/zustand/slices/vehicle-ui.slice'
import { dateToEpochSeconds } from '@/lib/utils/time'
import Image from 'next/image'
import { 
  Dialog, 
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog'

// Base URL for images from environment variable
const BASE_IMAGE_URL = process.env.NEXT_PUBLIC_BASE_IMAGE_URL || ''

// Helper function to format price - moved to top level
const formatPrice = (priceInCents: number) => {
  return `$${(priceInCents / 100).toFixed(2)}`
}

// Create a context for the search state
const VehicleSearchContext = createContext<ReturnType<typeof useVehicleSearch> | null>(null)

// Create a hook to use the search context
function useVehicleSearchContext() {
  const context = useContext(VehicleSearchContext)
  if (!context) {
    throw new Error('useVehicleSearchContext must be used within a VehicleSearchProvider')
  }
  return context
}

// Wrap components that use nuqs hooks with Suspense
function VehicleSearchProvider({ children }: { children: React.ReactNode }) {
  const searchState = useVehicleSearch()
  
  // FIXME: Initialize default values in development
  useEffect(() => {
    if (process.env.NODE_ENV === 'development' || process.env.NEXT_PUBLIC_APP_ENV === 'qa') {
      const { 
        locationParam, 
        dateRangeParam, 
        priceRangeParam,
        setLocation,
        setDateRange,
        setPriceRange
      } = searchState
      
      // Only set defaults if params aren't already in the URL
      // This ensures we don't override SSR-prefetched data
      if (!locationParam) {
        // Default Dallas area coordinates
        setLocation('32.833398,-96.76919,10000')
      }
      
      if (!dateRangeParam) {
        // Default to tomorrow through the day after
        const tomorrow = new Date()
        tomorrow.setDate(tomorrow.getDate() + 1)
        tomorrow.setHours(10, 0, 0, 0)
        
        const dayAfter = new Date(tomorrow)
        dayAfter.setDate(dayAfter.getDate() + 1)
        
        const fromEpoch = dateToEpochSeconds(tomorrow)
        const toEpoch = dateToEpochSeconds(dayAfter)
        setDateRange(fromEpoch, toEpoch)
      }
      
      if (!priceRangeParam) {
        setPriceRange(50, 1000)
      }
    }
  }, [searchState])
  
  // Use the same query key structure as server-side
  return (
    <VehicleSearchContext.Provider value={searchState}>
      {children}
    </VehicleSearchContext.Provider>
  )
}

export default function FindCarsPage() {
  // UI state from Zustand
  const { 
    selectedVehicleId, 
    setSelectedVehicleId,
    isFilterDrawerOpen,
    setFilterDrawerOpen,
  } = useVehicleUIStore()
  
  const [fromDateTime, setFromDateTime] = useState<{ date?: Date; time?: string }>({})
  const [toDateTime, setToDateTime] = useState<{ date?: Date; time?: string }>({})
  const today = new Date()
  
  // Get filters
  const { filters, isLoading: isLoadingFilters } = useFilters()
  
  return (
    <Suspense fallback={<div className="p-4">Loading filters...</div>}>
      <VehicleSearchProvider>
        <VehicleSearchContent 
          filters={filters}
          isLoadingFilters={isLoadingFilters}
          selectedVehicleId={selectedVehicleId}
          setSelectedVehicleId={setSelectedVehicleId}
          fromDateTime={fromDateTime}
          setFromDateTime={setFromDateTime}
          toDateTime={toDateTime}
          setToDateTime={setToDateTime}
          today={today}
          isFilterDrawerOpen={isFilterDrawerOpen}
          setFilterDrawerOpen={setFilterDrawerOpen}
        />
      </VehicleSearchProvider>
    </Suspense>
  )
}

// Separate component that accesses the search context
function VehicleSearchContent({ 
  filters,
  selectedVehicleId,
  setSelectedVehicleId,
  fromDateTime,
  setFromDateTime,
  toDateTime,
  setToDateTime,
  today,
  isFilterDrawerOpen,
  setFilterDrawerOpen
}: { 
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  filters: any
  isLoadingFilters: boolean
  selectedVehicleId: string | null
  setSelectedVehicleId: (id: string | null) => void
  fromDateTime: { date?: Date; time?: string }
  setFromDateTime: (dt: { date?: Date; time?: string }) => void
  toDateTime: { date?: Date; time?: string }
  setToDateTime: (dt: { date?: Date; time?: string }) => void
  today: Date
  isFilterDrawerOpen: boolean
  setFilterDrawerOpen: (isOpen: boolean) => void
}) {
  const { 
    vehicles, 
    isLoading: isLoadingVehicles,
    searchOptions, 
    setLocation,
    setDateRange,
    setPriceRange,
    setModelYearRange,
    toggleFuelType,
    toggleVehicleType,
    toggleTransmissionType,
    setMinSeats,
    clearFilters
  } = useVehicleSearchContext()

  // State for vehicle detail modal
  const [isModalOpen, setIsModalOpen] = useState(false)
  
  // Get selected vehicle object
  const selectedVehicle = selectedVehicleId 
    ? vehicles?.find(v => v.id === selectedVehicleId) || null
    : null
  
  // Open modal when vehicle is selected
  useEffect(() => {
    if (selectedVehicleId && selectedVehicle) {
      setIsModalOpen(true)
    }
  }, [selectedVehicleId, selectedVehicle])
  
  // Handle modal close
  const handleModalClose = () => {
    setIsModalOpen(false)
    // Keep the vehicle selected in the list
  }
  
  // Debug logs for troubleshooting
  console.log('[VehicleSearchContent] Current search options:', searchOptions)
  console.log('[VehicleSearchContent] Loading vehicles:', isLoadingVehicles)
  console.log('[VehicleSearchContent] Vehicles loaded:', vehicles?.length || 0)
  
  // Debug the filters
  console.log('Filters received:', filters)

  // Handle location input
  const handleLocationChange = (value: string) => {
    // In a real app, would use geocoding here
    // For demo we'll set a default location if there's any input
    if (value) {
      // Default Dallas area coordinates - use string format for location param
      setLocation('32.833398,-96.76919,10000')
    }
  }

  // Handle date-time selection
  const handleFromDateTimeSelect = (date: Date | undefined, time: string | undefined) => {
    setFromDateTime({ date, time })
    
    // Update search params if we have both dates
    if (date && toDateTime.date) {
      // Create a new date object with the time component
      const fromDate = new Date(date);
      if (time) {
        const [hours, minutes] = time.split(':').map(Number);
        fromDate.setHours(hours, minutes, 0, 0);
      }
      
      // Get the to date with time component
      const toDate = new Date(toDateTime.date);
      if (toDateTime.time) {
        const [hours, minutes] = toDateTime.time.split(':').map(Number);
        toDate.setHours(hours, minutes, 0, 0);
      }
      
      const fromEpoch = dateToEpochSeconds(fromDate)
      const toEpoch = dateToEpochSeconds(toDate)
      setDateRange(fromEpoch, toEpoch)
    }
    
    // If to date is before from date, reset it
    if (date && toDateTime.date && toDateTime.date < date) {
      setToDateTime({})
    }
  }

  const handleToDateTimeSelect = (date: Date | undefined, time: string | undefined) => {
    setToDateTime({ date, time })
    
    // Update search params if we have both dates
    if (date && fromDateTime.date) {
      // Create a new date object with the time component
      const fromDate = new Date(fromDateTime.date);
      if (fromDateTime.time) {
        const [hours, minutes] = fromDateTime.time.split(':').map(Number);
        fromDate.setHours(hours, minutes, 0, 0);
      }
      
      // Get the to date with time component
      const toDate = new Date(date);
      if (time) {
        const [hours, minutes] = time.split(':').map(Number);
        toDate.setHours(hours, minutes, 0, 0);
      }
      
      const fromEpoch = dateToEpochSeconds(fromDate)
      const toEpoch = dateToEpochSeconds(toDate)
      setDateRange(fromEpoch, toEpoch)
    }
  }

  // Select first car when vehicles are loaded
  // useEffect(() => {
  //   if (vehicles && vehicles.length > 0 && !selectedVehicleId) {
  //     setSelectedVehicleId(vehicles[0].id)
  //   }
  // }, [vehicles, selectedVehicleId, setSelectedVehicleId])
  
  // Helper to get checkbox filter options - with caching to avoid repeated calculations
  const getCheckboxOptions = (() => {
    const cache: Record<string, CheckboxFilterOption[]> = {}
    
    return (keyName: string): CheckboxFilterOption[] => {
      // Return from cache if we've already processed this keyName
      if (cache[keyName] !== undefined) {
        return cache[keyName]
      }
      
      if (!filters) {
        cache[keyName] = []
        return []
      }
      
      console.log(`Searching for filter with keyName: ${keyName}`)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const filter = filters.find((f: any) => f.keyName === keyName)
      console.log(`Found filter for ${keyName}:`, filter)
      
      let result: CheckboxFilterOption[] = []
      if (filter && Array.isArray(filter.data)) {
        result = filter.data as CheckboxFilterOption[]
      }
      
      // Cache the result
      cache[keyName] = result
      return result
    }
  })()
  
  // Helper to toggle fuel type with string conversion
  const handleToggleFuelType = (code: string | number) => {
    toggleFuelType(String(code))
  }

  // Helper to toggle vehicle type with string conversion
  const handleToggleVehicleType = (code: string | number) => {
    toggleVehicleType(String(code))
  }

  // Helper to toggle transmission type with string conversion
  const handleToggleTransmissionType = (code: string | number) => {
    toggleTransmissionType(String(code))
  }

  // Helper to count active filters for badge display
  const createActiveFiltersCount = () => {
    const activeFilters: Record<string, boolean> = {};
    
    if (searchOptions.priceRange && 
        (searchOptions.priceRange.min !== 50 || searchOptions.priceRange.max !== 1000)) {
      activeFilters.priceRange = true;
    }
    
    if (searchOptions.modelYearRange && 
        (searchOptions.modelYearRange.min !== 2014 || searchOptions.modelYearRange.max !== 2024)) {
      activeFilters.modelYearRange = true;
    }
    
    if (searchOptions.fuelTypes && searchOptions.fuelTypes.length > 0) {
      activeFilters.fuelTypes = true;
    }
    
    if (searchOptions.vehicleTypes && searchOptions.vehicleTypes.length > 0) {
      activeFilters.vehicleTypes = true;
    }
    
    if (searchOptions.transmissionTypes && searchOptions.transmissionTypes.length > 0) {
      activeFilters.transmissionTypes = true;
    }
    
    if (searchOptions.minSeats !== undefined) {
      activeFilters.minSeats = true;
    }
    
    return activeFilters;
  }

  // Main layout starts here
  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      {/* Sticky Search Bar - Improved for mobile-first approach */}
      <div className="sticky top-16 z-40 bg-white border-b border-gray-200 shadow-sm py-4">
        <div className="container mx-auto px-4">
          {/* Search Form - Stack on mobile, row on desktop */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Location Input */}
            <div className="relative sm:w-1/3">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <Input 
                type="text" 
                placeholder="Search location" 
                className="pl-9 h-11 w-full"
                value={searchOptions.location ? 'Dallas, TX' : ''}
                onChange={(e) => handleLocationChange(e.target.value)} 
              />
            </div>
            
            {/* Date Pickers - Hidden on mobile to save space, shown on tablet+ */}
            <div className="hidden sm:flex sm:flex-row gap-2 sm:w-2/3">
              <div className="relative w-1/2">
                <DateTimePicker 
                  date={fromDateTime.date}
                  time={fromDateTime.time}
                  label="From"
                  onSelect={handleFromDateTimeSelect}
                  minDate={today}
                  className="h-11"
                />
              </div>
              <div className="relative w-1/2">
                <DateTimePicker 
                  date={toDateTime.date}
                  time={toDateTime.time}
                  label="To"
                  onSelect={handleToDateTimeSelect}
                  minDate={fromDateTime.date || today}
                  className="h-11"
                />
              </div>
            </div>
            
            {/* Filter Button - On mobile and tablet */}
            <div className="flex sm:ml-1 sm:w-auto">
              <Sheet open={isFilterDrawerOpen} onOpenChange={setFilterDrawerOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="h-11 sm:px-4 flex items-center gap-2 w-full sm:w-auto">
                    <FilterIcon size={16} />
                    <span className="text-sm">Filters</span>
                    {/* Badge for active filters count */}
                    {Object.keys(createActiveFiltersCount()).length > 0 && (
                      <span className="ml-1 bg-primary text-white rounded-full text-xs px-2 py-0.5">
                        {Object.keys(createActiveFiltersCount()).length}
                      </span>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="overflow-y-auto w-full sm:max-w-sm">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-semibold">Filters</h2>
                    <Button variant="ghost" size="sm" onClick={clearFilters}>Clear All</Button>
                  </div>
                  
                  {/* Additional mobile-only date pickers */}
                  <div className="block sm:hidden space-y-4 mb-6">
                    <h3 className="font-medium">Booking Dates</h3>
                    <div className="space-y-3">
                      <DateTimePicker
                        date={fromDateTime.date}
                        time={fromDateTime.time}
                        label="From Date"
                        onSelect={handleFromDateTimeSelect}
                        minDate={today}
                        className="w-full"
                      />
                      <DateTimePicker
                        date={toDateTime.date}
                        time={toDateTime.time}
                        label="To Date"
                        onSelect={handleToDateTimeSelect}
                        minDate={fromDateTime.date || today}
                        className="w-full"
                      />
                    </div>
                  </div>
                  
                  {/* Price Range - Mobile */}
                  <div className="space-y-4 mb-6">
                    <h3 className="font-medium">Price Range</h3>
                    <div className="px-2">
                      <Slider
                        defaultValue={[searchOptions.priceRange?.min || 50, searchOptions.priceRange?.max || 1000]}
                        max={1000}
                        min={50}
                        step={10}
                        onValueChange={(values) => {
                          setPriceRange(values[0], values[1])
                        }}
                      />
                      <div className="flex justify-between mt-2">
                        <span className="text-sm text-gray-500">{formatPrice((searchOptions.priceRange?.min || 50) * 100)}/day</span>
                        <span className="text-sm text-gray-500">{formatPrice((searchOptions.priceRange?.max || 1000) * 100)}/day</span>
                      </div>
                    </div>
                  </div>

                  {/* Model Year Range - Mobile */}
                  <div className="space-y-4 mb-6">
                    <h3 className="font-medium">Model Year</h3>
                    <div className="px-2">
                      <Slider
                        defaultValue={[searchOptions.modelYearRange?.min || 2014, searchOptions.modelYearRange?.max || 2024]}
                        max={2024}
                        min={2014}
                        step={1}
                        onValueChange={(values) => {
                          setModelYearRange(values[0], values[1])
                        }}
                      />
                      <div className="flex justify-between mt-2">
                        <span className="text-sm text-gray-500">{searchOptions.modelYearRange?.min || 2014}</span>
                        <span className="text-sm text-gray-500">{searchOptions.modelYearRange?.max || 2024}</span>
                      </div>
                    </div>
                  </div>

                  {/* Fuel Type - Mobile */}
                  {getCheckboxOptions('fuelType').length > 0 && (
                    <div className="space-y-4 mb-6">
                      <h3 className="font-medium">Fuel Type</h3>
                      <div className="space-y-2">
                        {getCheckboxOptions('fuelType').map((option,idx) => (
                          <div key={`${option.code}-${idx}`} className="flex items-center space-x-2">
                            <Checkbox 
                              id={`fuelType-${option.code}`} 
                              checked={searchOptions.fuelTypes?.includes(String(option.code)) || false}
                              onCheckedChange={() => handleToggleFuelType(option.code)}
                            />
                            <Label htmlFor={`fuelType-${option.code}`}>{option.value}</Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Vehicle Type - Mobile */}
                  {getCheckboxOptions('vehicleType').length > 0 && (
                    <div className="space-y-4 mb-6">
                      <h3 className="font-medium">Vehicle Type</h3>
                      <div className="space-y-2">
                        {getCheckboxOptions('vehicleType').map((option,idx) => (
                          <div key={`${option.code}-${idx}`} className="flex items-center space-x-2">
                            <Checkbox 
                              id={`vehicleType-${option.code}`} 
                              checked={searchOptions.vehicleTypes?.includes(String(option.code)) || false}
                              onCheckedChange={() => handleToggleVehicleType(option.code)}
                            />
                            <Label htmlFor={`vehicleType-${option.code}`}>{option.value}</Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Transmission Type - Mobile */}
                  {getCheckboxOptions('transmissionType').length > 0 && (
                    <div className="space-y-4 mb-6">
                      <h3 className="font-medium">Transmission</h3>
                      <div className="space-y-2">
                        {getCheckboxOptions('transmissionType').map((option,idx) => (
                          <div key={`${option.code}-${idx}`} className="flex items-center space-x-2">
                            <Checkbox 
                              id={`transmissionType-${option.code}`} 
                              checked={searchOptions.transmissionTypes?.includes(String(option.code)) || false}
                              onCheckedChange={() => handleToggleTransmissionType(option.code)}
                            />
                            <Label htmlFor={`transmissionType-${option.code}`}>{option.value}</Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Number of Seats - Mobile */}
                  {getCheckboxOptions('noOfSeats').length > 0 && (
                    <div className="space-y-4 mb-6">
                      <h3 className="font-medium">Number of Seats</h3>
                      <div className="space-y-2">
                        {getCheckboxOptions('noOfSeats').map((option,idx) => (
                          <div key={`${option.code}-${idx}`} className="flex items-center space-x-2">
                            <Checkbox 
                              id={`noOfSeats-${option.code}`} 
                              checked={searchOptions.minSeats === Number(option.code)}
                              onCheckedChange={(checked) => {
                                setMinSeats(checked ? Number(option.code) : undefined)
                              }}
                            />
                            <Label htmlFor={`noOfSeats-${option.code}`}>{option.value}</Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Layout - Improved structure */}
      <main className="container mx-auto py-4 sm:py-6 px-4">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Desktop Filters - Hidden on mobile/tablet, visible on desktop */}
          <aside className="hidden lg:block w-64 sticky top-32 self-start overflow-y-auto max-h-[calc(100vh-8rem)]">
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold">Filters</h2>
                <Button variant="ghost" size="sm" onClick={clearFilters}>Clear All</Button>
              </div>
              
              {/* Price Range - Desktop */}
              <div className="space-y-4">
                <h3 className="font-medium">Price Range</h3>
                <div className="px-2">
                  <Slider
                    defaultValue={[searchOptions.priceRange?.min || 50, searchOptions.priceRange?.max || 1000]}
                    max={1000}
                    min={50}
                    step={10}
                    onValueChange={(values) => {
                      setPriceRange(values[0], values[1])
                    }}
                  />
                  <div className="flex justify-between mt-2">
                    <span className="text-sm text-gray-500">{formatPrice((searchOptions.priceRange?.min || 50) * 100)}/day</span>
                    <span className="text-sm text-gray-500">{formatPrice((searchOptions.priceRange?.max || 1000) * 100)}/day</span>
                  </div>
                </div>
              </div>

              {/* Model Year Range - Desktop */}
              <div className="space-y-4">
                <h3 className="font-medium">Model Year</h3>
                <div className="px-2">
                  <Slider
                    defaultValue={[searchOptions.modelYearRange?.min || 2014, searchOptions.modelYearRange?.max || 2024]}
                    max={2024}
                    min={2014}
                    step={1}
                    onValueChange={(values) => {
                      setModelYearRange(values[0], values[1])
                    }}
                  />
                  <div className="flex justify-between mt-2">
                    <span className="text-sm text-gray-500">{searchOptions.modelYearRange?.min || 2014}</span>
                    <span className="text-sm text-gray-500">{searchOptions.modelYearRange?.max || 2024}</span>
                  </div>
                </div>
              </div>

              {/* Fuel Type - Desktop */}
              {getCheckboxOptions('fuelType').length > 0 && (
                <div className="space-y-4">
                  <h3 className="font-medium">Fuel Type</h3>
                  <div className="space-y-2">
                    {getCheckboxOptions('fuelType').map((option,idx) => (
                      <div key={`${option.code}-${idx}`} className="flex items-center space-x-2">
                        <Checkbox 
                          id={`desktop-fuelType-${option.code}`} 
                          checked={searchOptions.fuelTypes?.includes(String(option.code)) || false}
                          onCheckedChange={() => handleToggleFuelType(option.code)}
                        />
                        <Label htmlFor={`desktop-fuelType-${option.code}`}>{option.value}</Label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Vehicle Type - Desktop */}
              {getCheckboxOptions('vehicleType').length > 0 && (
                <div className="space-y-4">
                  <h3 className="font-medium">Vehicle Type</h3>
                  <div className="space-y-2">
                    {getCheckboxOptions('vehicleType').map((option,idx) => (
                      <div key={`${option.code}-${idx}`} className="flex items-center space-x-2">
                        <Checkbox 
                          id={`desktop-vehicleType-${option.code}`} 
                          checked={searchOptions.vehicleTypes?.includes(String(option.code)) || false}
                          onCheckedChange={() => handleToggleVehicleType(option.code)}
                        />
                        <Label htmlFor={`desktop-vehicleType-${option.code}`}>{option.value}</Label>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* Vehicle Listings go here */}
          <div className="flex-grow">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Available Vehicles</h2>
              {vehicles && vehicles.length > 0 && (
                <span className="text-sm text-gray-500">
                  {vehicles.length} {vehicles.length === 1 ? 'result' : 'results'}
                </span>
              )}
            </div>
            
            {isLoadingVehicles ? (
              <VehicleListSkeleton />
            ) : vehicles && vehicles.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {vehicles.map((vehicle: PublicVehicle, index: number) => (
                  <Card 
                    key={vehicle.id} 
                    className={cn(
                      "py-0 cursor-pointer transition-all duration-200 hover:shadow-lg border-gray-200 overflow-hidden",
                      selectedVehicleId === vehicle.id ? "ring-2 ring-primary" : ""
                    )}
                    onClick={() => setSelectedVehicleId(vehicle.id)}
                  >
                    {/* Card Header with Image and Price Tag */}
                    <div className="aspect-[4/3] relative overflow-hidden">
                      {vehicle.images && vehicle.images.length > 0 ? (
                        <Image 
                          src={`${BASE_IMAGE_URL}/${vehicle.images[0].relativePath}`}
                          alt={`${vehicle.make} ${vehicle.model}`}
                          className="w-full h-full object-cover transition-transform hover:scale-105"
                          width={400}
                          height={300}
                          unoptimized={!BASE_IMAGE_URL}
                          priority={index < 6}
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-200">
                          <span className="text-gray-500 font-medium">No Image</span>
                        </div>
                      )}
                      <div className="absolute top-0 left-0 m-3 bg-white text-primary font-medium px-2 py-1 rounded shadow-sm text-sm">
                        Free pickup at DAL
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                        <div className="text-white font-semibold text-xl">{formatPrice(vehicle.priceInCents)}<span className="text-sm font-normal opacity-90">/day</span></div>
                      </div>
                    </div>
                    
                    {/* Card Content */}
                    <CardContent className="pt-3 pb-4">
                      <div className="mb-1">
                        <div className="text-lg font-bold line-clamp-1">{vehicle.make} {vehicle.model}</div>
                        <div className="text-sm text-gray-500">{vehicle.modelYear}</div>
                      </div>
                      
                      {/* Vehicle Details */}
                      <div className="grid grid-cols-2 gap-2 mt-3">
                        {vehicle.numberOfSeats && (
                          <div className="flex items-center text-sm">
                            <span className="bg-gray-100 text-gray-700 rounded-full w-6 h-6 flex items-center justify-center mr-2">
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M4 18v-5a5 5 0 0 1 10 0v5"/>
                                <path d="M12 13v5"/>
                                <path d="M12 18h4"/>
                                <path d="M17 18H3"/>
                              </svg>
                            </span>
                            {vehicle.numberOfSeats} Seats
                          </div>
                        )}
                        
                        {vehicle.transmissionType && (
                          <div className="flex items-center text-sm">
                            <span className="bg-gray-100 text-gray-700 rounded-full w-6 h-6 flex items-center justify-center mr-2">
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="7" cy="5" r="2"/>
                                <circle cx="17" cy="5" r="2"/>
                                <path d="M14 2h-4"/>
                                <path d="M7 12a4 4 0 0 1 8 0"/>
                                <circle cx="12" cy="12" r="3"/>
                                <path d="M5 22v-5a7 7 0 0 1 14 0v5"/>
                              </svg>
                            </span>
                            {vehicle.transmissionType}
                          </div>
                        )}
                        
                        {vehicle.fuelType && (
                          <div className="flex items-center text-sm">
                            <span className="bg-gray-100 text-gray-700 rounded-full w-6 h-6 flex items-center justify-center mr-2">
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M3 22V12a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z"/>
                                <path d="M14 22V6l1.5-1.5"/>
                                <path d="M14 14h1.5a2 2 0 0 1 2 2v0a2 2 0 0 0 2 2v0a2 2 0 0 0 2-2v-5.5a2 2 0 0 0-.5-1.3L17 5V2"/>
                              </svg>
                            </span>
                            {vehicle.fuelType}
                          </div>
                        )}
                        
                        {vehicle.pickupLocation && (
                          <div className="flex items-center text-sm">
                            <span className="bg-gray-100 text-gray-700 rounded-full w-6 h-6 flex items-center justify-center mr-2">
                              <MapPin size={14} />
                            </span>
                            {`${vehicle.pickupLocation.lat.toFixed(2)}, ${vehicle.pickupLocation.lon.toFixed(2)}` || 'Dallas'}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="bg-gray-50 rounded-lg p-8 text-center my-8">
                <div className="text-gray-500 mb-4">No vehicles found matching your criteria</div>
                <Button variant="outline" onClick={clearFilters} className="px-6">Clear All Filters</Button>
              </div>
            )}
          </div>
        </div>
      </main>
      
      {/* Vehicle Detail Modal */}
      <VehicleDetailModal 
        vehicle={selectedVehicle}
        isOpen={isModalOpen}
        onClose={handleModalClose}
      />
    </div>
  )
}

// Vehicle Detail Modal
const VehicleDetailModal = ({ 
  vehicle, 
  isOpen, 
  onClose 
}: { 
  vehicle: PublicVehicle | null
  isOpen: boolean
  onClose: () => void
}) => {
  if (!vehicle) return null;
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden">
        <div className="relative aspect-video">
          {vehicle.images && vehicle.images.length > 0 ? (
            <Image 
              src={`${BASE_IMAGE_URL}/${vehicle.images[0].relativePath}`}
              alt={`${vehicle.make} ${vehicle.model}`}
              className="w-full h-full object-cover"
              width={600}
              height={400}
              unoptimized={!BASE_IMAGE_URL}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-200">
              <span className="text-gray-500 font-medium">No Image</span>
            </div>
          )}
        </div>
        
        <div className="p-6">
          <DialogHeader>
            <div className="flex justify-between items-start">
              <div>
                <DialogTitle className="text-2xl font-bold">{vehicle.make} {vehicle.model}</DialogTitle>
                <DialogDescription className="text-lg">{vehicle.modelYear}</DialogDescription>
              </div>
              <div className="text-xl font-bold text-primary">{formatPrice(vehicle.priceInCents)}<span className="text-sm font-normal text-gray-500">/day</span></div>
            </div>
          </DialogHeader>
          
          <div className="mt-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-3 rounded">
                <div className="text-sm text-gray-500">Transmission</div>
                <div className="font-medium">{vehicle.transmissionType || 'Not specified'}</div>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <div className="text-sm text-gray-500">Fuel Type</div>
                <div className="font-medium">{vehicle.fuelType || 'Not specified'}</div>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <div className="text-sm text-gray-500">Seats</div>
                <div className="font-medium">{vehicle.numberOfSeats || 'Not specified'}</div>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <div className="text-sm text-gray-500">Vehicle Type</div>
                <div className="font-medium">{vehicle.vehicleType || 'Not specified'}</div>
              </div>
            </div>
            
            {/* Vehicle location */}
            {vehicle.pickupLocation && (
              <div className="mt-4">
                <div className="text-sm text-gray-500 mb-1">Pickup Location</div>
                <div className="flex items-center">
                  <MapPin className="h-4 w-4 text-gray-500 mr-1" />
                  <span>Coordinates: {vehicle.pickupLocation.lat.toFixed(6)}, {vehicle.pickupLocation.lon.toFixed(6)}</span>
                </div>
              </div>
            )}
          </div>
          
          <DialogFooter className="mt-6">
            <Button className="w-full" size="lg">Book Now</Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Vehicle Card Skeleton for loading state
const VehicleCardSkeleton = () => (
  <div className="rounded-lg overflow-hidden bg-white border border-gray-200 animate-pulse">
    <div className="aspect-[4/3] sm:aspect-video bg-gray-300"></div>
    <div className="p-4">
      <div className="h-5 bg-gray-300 rounded mb-2 w-3/4"></div>
      <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
      <div className="flex gap-2">
        <div className="h-6 bg-gray-200 rounded-full w-16"></div>
        <div className="h-6 bg-gray-200 rounded-full w-20"></div>
      </div>
    </div>
  </div>
);

// Loading state for vehicle list
const VehicleListSkeleton = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
    {Array(6).fill(0).map((_, index) => (
      <VehicleCardSkeleton key={index} />
    ))}
  </div>
);