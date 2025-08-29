'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { 
  ArrowLeft, Calendar, DollarSign, Edit, Map, Eye, Car,  Zap, Check, Loader2, X
} from 'lucide-react'
import { useBusinessVehicleDetails } from '@/lib/hooks/use-business-vehicle-details'

// Tab types for the vehicle details page
type VehicleTab = 'details' | 'description' | 'location' | 'photos' | 'pricing' | 'discounts'

// Map numeric days to weekday names
const DAY_NAMES: Record<string, string> = {
  '1': 'Monday',
  '2': 'Tuesday', 
  '3': 'Wednesday',
  '4': 'Thursday',
  '5': 'Friday',
  '6': 'Saturday',
  '7': 'Sunday',
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <div className="w-5 h-5 bg-gray-200 rounded mr-4"></div>
          <div className="w-12 h-12 bg-gray-200 rounded-md mr-4"></div>
          <div>
            <div className="h-6 bg-gray-200 rounded w-48 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-32"></div>
          </div>
        </div>
        <div className="flex space-x-3">
          <div className="h-10 bg-gray-200 rounded w-24"></div>
          <div className="h-10 bg-gray-200 rounded w-24"></div>
        </div>
      </div>
      <div className="h-64 bg-gray-200 rounded-lg"></div>
    </div>
  )
}

function ErrorState({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center">
        <Link href="/host/dashboard-v2/vehicles" className="mr-4 text-gray-600 hover:text-gray-800">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-semibold text-gray-800">Vehicle Details</h1>
      </div>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
        <div className="text-red-500 mb-4">⚠️</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load vehicle details</h3>
        <p className="text-gray-500 mb-4">{error.message}</p>
        <button
          onClick={onRetry}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium"
        >
          Try Again
        </button>
      </div>
    </div>
  )
}

export default function VehicleDetailsPage() {
  const { vehicle, isLoading, isError, error, refetch, updatePricing, updateLastMinuteBoost, isUpdating } = useBusinessVehicleDetails()
  
  // State for managing the active tab
  const [activeTab, setActiveTab] = useState<VehicleTab>('pricing')
  
  // Daily pricing state
  const [isEditingPricing, setIsEditingPricing] = useState(false)
  const [dailyPrices, setDailyPrices] = useState<Record<string, number>>({})
  const [basePrice, setBasePrice] = useState<number>(0)
  
  // Last-minute boost pricing state
  const [boostPercentage, setBoostPercentage] = useState(0)
  const [initialBoostPercentage, setInitialBoostPercentage] = useState(0)
  
  // Initialize pricing state when vehicle data loads
  React.useEffect(() => {
    if (vehicle?.pricing) {
      const prices = vehicle.pricing.dailyPriceInCents ? 
        Object.fromEntries(
          Object.entries(vehicle.pricing.dailyPriceInCents).map(([day, price]) => [day, price / 100])
        ) : 
        {
          '1': vehicle.pricing.basePriceInCents / 100,
          '2': vehicle.pricing.basePriceInCents / 100,
          '3': vehicle.pricing.basePriceInCents / 100,
          '4': vehicle.pricing.basePriceInCents / 100,
          '5': vehicle.pricing.basePriceInCents / 100,
          '6': vehicle.pricing.basePriceInCents / 100,
          '7': vehicle.pricing.basePriceInCents / 100,
        }
      
      setDailyPrices(prices)
      setBasePrice(vehicle.pricing.basePriceInCents / 100)
      
      const boost = vehicle.pricing.boostPricingInPercentage ?? 0
      setBoostPercentage(boost)
      setInitialBoostPercentage(boost)
    }
  }, [vehicle])
  
  // Handle pricing edit
  const handleEditPricing = () => {
    setIsEditingPricing(true)
  }
  
  const handleCancelPricing = () => {
    if (vehicle?.pricing) {
      const prices = vehicle.pricing.dailyPriceInCents ? 
        Object.fromEntries(
          Object.entries(vehicle.pricing.dailyPriceInCents).map(([day, price]) => [day, price / 100])
        ) : 
        {
          '1': vehicle.pricing.basePriceInCents / 100,
          '2': vehicle.pricing.basePriceInCents / 100,
          '3': vehicle.pricing.basePriceInCents / 100,
          '4': vehicle.pricing.basePriceInCents / 100,
          '5': vehicle.pricing.basePriceInCents / 100,
          '6': vehicle.pricing.basePriceInCents / 100,
          '7': vehicle.pricing.basePriceInCents / 100,
        }
      
      setDailyPrices(prices)
      setBasePrice(vehicle.pricing.basePriceInCents / 100)
    }
    setIsEditingPricing(false)
  }
  
  const handleApplyBasePrice = () => {
    const updatedPrices = { ...dailyPrices }
    for (let i = 1; i <= 7; i++) {
      updatedPrices[i.toString()] = basePrice
    }
    setDailyPrices(updatedPrices)
  }
  
  const handlePriceChange = (day: string, value: string) => {
    const priceValue = parseFloat(value) || 0
    setDailyPrices(prev => ({
      ...prev,
      [day]: priceValue
    }))
  }
  
  const handleBasePriceChange = (value: string) => {
    const priceValue = parseFloat(value) || 0
    setBasePrice(priceValue)
  }
  
  const handleSavePricing = async () => {
    try {
      const basePriceInCents = Math.round(basePrice * 100)
      const dailyPricesInCents: Record<string, number> = {}
      
      Object.entries(dailyPrices).forEach(([day, dailyPrice]) => {
        dailyPricesInCents[day] = Math.round(dailyPrice * 100)
      })
      
      const pricingPayload = {
        pricing: {
          basePriceInCents,
          dailyPriceInCents: dailyPricesInCents
        }
      }
      
      await updatePricing(pricingPayload)
      setIsEditingPricing(false)
    } catch (error) {
      console.error('Failed to save pricing:', error)
    }
  }
  
  // Handle boost pricing
  const handleSaveBoost = async () => {
    try {
      await updateLastMinuteBoost(boostPercentage)
      setInitialBoostPercentage(boostPercentage)
    } catch (error) {
      console.error('Failed to save boost settings:', error)
    }
  }
  
  const hasBoostChanges = boostPercentage !== initialBoostPercentage
  
  // Calculate boosted price
  const calculateBoostedPrice = (price: number, percentage: number) => {
    const boost = price * (percentage / 100)
    return (price + boost).toFixed(2)
  }

  // Handle loading state
  if (isLoading) {
    return <LoadingSkeleton />
  }

  // Handle error state
  if (isError && error) {
    return <ErrorState error={error} onRetry={refetch} />
  }

  // Handle case where vehicle is not found
  if (!vehicle) {
    return <ErrorState error={new Error('Vehicle not found')} onRetry={refetch} />
  }

  // Render the active tab content
  const renderTabContent = () => {
    switch (activeTab) {
      case 'pricing':
        return (
          <div className="space-y-6">
            {/* Daily Pricing Section */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-semibold text-gray-800">Daily Pricing</h3>
                  {!isEditingPricing && (
                    <button
                      onClick={handleEditPricing}
                      className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-blue-600 hover:text-blue-700"
                      disabled={isUpdating}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </button>
                  )}
                </div>
                
                {isEditingPricing ? (
                  <>
                    {/* Base Price Input */}
                    <div className="mb-6">
                      <div className="flex flex-wrap gap-3 items-end">
                        <div className="w-32">
                          <label htmlFor="basePrice" className="block text-sm font-medium text-gray-700 mb-2">Base Price</label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <DollarSign className="h-4 w-4 text-gray-500" />
                            </div>
                            <input
                              id="basePrice"
                              type="number"
                              value={basePrice}
                              onChange={(e) => handleBasePriceChange(e.target.value)}
                              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                              min={0}
                              step={0.01}
                              disabled={isUpdating}
                              aria-label="Base price in dollars"
                            />
                          </div>
                        </div>
                        <button 
                          onClick={handleApplyBasePrice}
                          disabled={isUpdating}
                          className="px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 disabled:opacity-50"
                        >
                          Apply to All Days
                        </button>
                      </div>
                    </div>
                    
                    {/* Daily Price Inputs */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                      {Array.from({ length: 7 }, (_, i) => {
                        const day = (i + 1).toString()
                        return (
                          <div key={day}>
                            <label htmlFor={`day-${day}`} className="block text-sm font-medium text-gray-700 mb-2">
                              {DAY_NAMES[day]}
                            </label>
                            <div className="relative">
                              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <DollarSign className="h-4 w-4 text-gray-500" />
                              </div>
                              <input
                                id={`day-${day}`}
                                type="number"
                                value={dailyPrices[day] || 0}
                                onChange={(e) => handlePriceChange(day, e.target.value)}
                                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                min={0}
                                step={0.01}
                                disabled={isUpdating}
                                aria-label={`${DAY_NAMES[day]} price in dollars`}
                              />
                            </div>
                          </div>
                        )
                      })}
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="flex justify-end space-x-3">
                      <button 
                        className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                        onClick={handleCancelPricing}
                        disabled={isUpdating}
                      >
                        <X className="h-4 w-4 mr-1 inline" />
                        Cancel
                      </button>
                      <button 
                        onClick={handleSavePricing}
                        disabled={isUpdating}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium disabled:opacity-50 inline-flex items-center"
                      >
                        {isUpdating ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          <>
                            <Check className="h-4 w-4 mr-1" />
                            Save Pricing
                          </>
                        )}
                      </button>
                    </div>
                  </>
                ) : (
                  /* Display Mode */
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
                    {Array.from({ length: 7 }, (_, i) => {
                      const day = (i + 1).toString()
                      const price = vehicle.pricing.dailyPriceInCents?.[day] || vehicle.pricing.basePriceInCents
                      
                      return (
                        <div key={day} className="bg-gray-100 p-3 rounded text-center">
                          <div className="text-xs text-gray-500">{DAY_NAMES[day]}</div>
                          <div className="font-medium">${(price / 100).toFixed(2)}</div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
            
            {/* Last-minute Boost Pricing Section */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-6">
                <div className="flex items-center mb-2">
                  <Zap className="h-5 w-5 text-yellow-500 mr-2" />
                  <h4 className="text-lg font-semibold">Last-minute Boost Pricing</h4>
                </div>
                <p className="text-sm text-gray-600 mb-4">Increase your price for same-day bookings.</p>
                
                <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-4">
                  <div className="space-y-2 flex-grow">
                    <div className="text-sm text-gray-500">Boost percentage</div>
                    <div className="flex items-center space-x-3">
                      <select 
                        className="block w-full py-2 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:w-[180px]"
                        value={boostPercentage}
                        onChange={(e) => setBoostPercentage(Number(e.target.value))}
                        disabled={isUpdating}
                        aria-label="Boost percentage"
                      >
                        <option value={0}>0%</option>
                        <option value={3}>3%</option>
                        <option value={5}>5%</option>
                        <option value={10}>10%</option>
                      </select>
                      <span className="text-xs text-gray-500">Recommended: 5%</span>
                    </div>
                  </div>

                  <button 
                    onClick={handleSaveBoost} 
                    disabled={!hasBoostChanges || isUpdating}
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isUpdating ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Check className="h-4 w-4 mr-1" />
                        Save
                      </>
                    )}
                  </button>
                </div>
                
                {boostPercentage > 0 && (
                  <div className="mt-4 text-sm">
                    <span className="text-gray-500">
                      With a <span className="font-medium text-gray-700">{boostPercentage}%</span> boost, a ${(vehicle.pricing.basePriceInCents / 100).toFixed(2)} daily rate becomes <span className="text-green-600 font-medium">${calculateBoostedPrice(vehicle.pricing.basePriceInCents / 100, boostPercentage)}</span> for same-day bookings. (${(vehicle.pricing.basePriceInCents / 100).toFixed(2)} + ${((vehicle.pricing.basePriceInCents / 100) * (boostPercentage / 100)).toFixed(2)})
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )
      case 'details':
        return (
          <>
            {/* Vehicle Specifications */}
            <div className="col-span-3 lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Vehicle Specifications</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 text-sm">
                    <div>
                      <p className="text-gray-500">Make: <span className="text-gray-800 font-medium">{vehicle.make}</span></p>
                    </div>
                    <div>
                      <p className="text-gray-500">Model: <span className="text-gray-800 font-medium">{vehicle.model}</span></p>
                    </div>
                    <div>
                      <p className="text-gray-500">Year: <span className="text-gray-800 font-medium">{vehicle.modelYear}</span></p>
                    </div>
                    <div>
                      <p className="text-gray-500">License: <span className="text-gray-800 font-medium">{vehicle.licensePlateNumber}</span></p>
                    </div>
                    <div>
                      <p className="text-gray-500">VIN: <span className="text-gray-800 font-medium">{vehicle.vin}</span></p>
                    </div>
                    <div>
                      <p className="text-gray-500">Mileage: <span className="text-gray-800 font-medium">{vehicle.mileage || 'N/A'}</span></p>
                    </div>
                    <div>
                      <p className="text-gray-500">Seats: <span className="text-gray-800 font-medium">{vehicle.numberOfSeats || 'N/A'}</span></p>
                    </div>
                    <div>
                      <p className="text-gray-500">Transmission: <span className="text-gray-800 font-medium">{vehicle.transmissionType}</span></p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Manage Vehicle */}
            <div className="col-span-3 lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Manage Vehicle</h3>
                  <div className="space-y-3">
                    <button className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium bg-blue-50 text-blue-600 hover:bg-blue-100">
                      <Calendar className="h-4 w-4 mr-2" />
                      Calendar
                    </button>
                    <button className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium bg-blue-50 text-blue-600 hover:bg-blue-100">
                      <Map className="h-4 w-4 mr-2" />
                      View Trips
                    </button>
                    <button className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium bg-blue-50 text-blue-600 hover:bg-blue-100">
                      <Eye className="h-4 w-4 mr-2" />
                      View Listing
                    </button>
                    <button className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium bg-blue-50 text-blue-600 hover:bg-blue-100">
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Listing
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )
      default:
        return (
          <div className="col-span-3 p-6 bg-white rounded-lg shadow">
            <p className="text-gray-600">Content for {activeTab} tab is coming soon.</p>
          </div>
        )
    }
  }

  return (
    <div className="space-y-6">
      {/* Vehicle Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <Link href="/host/dashboard-v2/vehicles" className="mr-4 text-gray-600 hover:text-gray-800">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="w-12 h-12 rounded-md bg-gray-200 flex items-center justify-center mr-4">
            {vehicle.images && vehicle.images.length > 0 ? (
              <img 
                src={vehicle.images[0].relativePath} 
                alt={`${vehicle.make} ${vehicle.model}`}
                className="w-12 h-12 rounded-md object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none'
                  e.currentTarget.nextElementSibling?.classList.remove('hidden')
                }}
              />
            ) : null}
            <Car className="h-6 w-6 text-gray-500" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">
              {vehicle.modelYear} {vehicle.make} {vehicle.model}
              {vehicle.trim && <span className="text-gray-600"> {vehicle.trim}</span>}
            </h2>
            <p className="text-sm text-gray-500">License Plate: {vehicle.licensePlateNumber}</p>
          </div>
        </div>
        <div className="flex space-x-3">
          <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
            <Eye className="h-4 w-4 mr-2" />
            View Listing
          </button>
          <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium">
            <Edit className="h-4 w-4 mr-2" />
            Edit Details
          </button>
        </div>
      </div>
      
      {/* Tabs */}
      <div>
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex overflow-x-auto pb-1">
            <button 
              onClick={() => setActiveTab('details')}
              className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm mr-8 ${
                activeTab === 'details' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Vehicle Details
            </button>
            <button 
              onClick={() => setActiveTab('description')}
              className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm mr-8 ${
                activeTab === 'description' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Description
            </button>
            <button 
              onClick={() => setActiveTab('location')}
              className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm mr-8 ${
                activeTab === 'location' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Location
            </button>
            <button 
              onClick={() => setActiveTab('photos')}
              className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm mr-8 ${
                activeTab === 'photos' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Photos
            </button>
            <button 
              onClick={() => setActiveTab('pricing')}
              className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm mr-8 ${
                activeTab === 'pricing' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Pricing
            </button>
            <button 
              onClick={() => setActiveTab('discounts')}
              className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm mr-8 ${
                activeTab === 'discounts' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Discounts
            </button>
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className={activeTab === 'pricing' ? '' : 'grid grid-cols-3 gap-6'}>
        {renderTabContent()}
      </div>
    </div>
  )
} 