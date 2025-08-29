'use client'

import { useBusinessVehicleDetails } from '@/lib/hooks/use-business-vehicle-details'
import { Card } from '@/components/ui/card'
import { ArrowLeft, Loader2 } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { Badge } from '@/components/ui/badge'
import { VehicleDetailsSection } from './components/VehicleDetailsSection'
import { DescriptionSection } from './components/DescriptionSection'
import { LocationSection } from './components/LocationSection'
import { DailyPricingSection } from './components/DailyPricingSection'
import { DiscountSection } from './components/DiscountSection'
import { LastMinuteBoostSection } from './components/LastMinuteBoostSection'
import { Toaster } from 'sonner'

export default function VehicleDetailsPage() {
  const { vehicle, isLoading, isError, error } = useBusinessVehicleDetails()

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading vehicle details...</span>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex justify-center min-h-screen bg-gray-50 pt-20">
        <div className="w-full max-w-7xl px-4 py-8">
          <div className="mb-6">
            <Link href="/host/vehicle" className="flex items-center text-gray-600 hover:text-gray-900">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to vehicles
            </Link>
          </div>
          <Card className="bg-white p-8">
            <h1 className="text-2xl font-bold mb-4 text-red-600">Error Loading Vehicle</h1>
            <p className="text-gray-700">
              {error?.message || 'An unexpected error occurred while loading the vehicle details.'}
            </p>
          </Card>
        </div>
      </div>
    )
  }

  if (!vehicle) {
    return (
      <div className="flex justify-center min-h-screen bg-gray-50 pt-20">
        <div className="w-full max-w-7xl px-4 py-8">
          <div className="mb-6">
            <Link href="/host/vehicle" className="flex items-center text-gray-600 hover:text-gray-900">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to vehicles
            </Link>
          </div>
          <Card className="bg-white p-8">
            <h1 className="text-2xl font-bold mb-4">Vehicle Not Found</h1>
            <p className="text-gray-700">The requested vehicle could not be found.</p>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster />
      <div className="w-full max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <Link href="/host/vehicle" className="flex items-center text-gray-600 hover:text-gray-900 mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to vehicles
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {vehicle.make} {vehicle.model} {vehicle.modelYear}
              </h1>
              <p className="text-gray-600 mt-1">{vehicle.trim}</p>
            </div>
            <Badge 
              variant={vehicle.vehicleStatus === 'ACTIVE' ? 'default' : 'secondary'}
              className="text-sm"
            >
              {vehicle.vehicleStatus}
            </Badge>
          </div>
        </div>

        {/* Vehicle Images */}
        <Card className="bg-white p-6 mb-6">
          {vehicle.images.length > 0 && (
            <div className="mb-2">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {vehicle.images.slice(0, 3).map((image, index) => (
                  <div key={index} className="relative h-48 rounded-lg overflow-hidden">
                    <Image
                      src={`${process.env.NEXT_PUBLIC_BASE_IMAGE_URL}/${image.relativePath}`}
                      alt={`${vehicle.make} ${vehicle.model} image ${index + 1}`}
                      fill
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
        
        {/* Horizontal sections - stacked vertically */}
        <div className="flex flex-col space-y-6 mb-6">
          <VehicleDetailsSection vehicle={vehicle} />
          <DescriptionSection vehicle={vehicle} />
          <LocationSection vehicle={vehicle} />
          <DailyPricingSection vehicle={vehicle} />
          <DiscountSection vehicle={vehicle} />
          <LastMinuteBoostSection vehicle={vehicle} />
        </div>
        
      </div>
    </div>
  )
} 