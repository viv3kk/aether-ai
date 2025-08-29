'use client'

import { useBusinessVehicles } from '@/lib/hooks/use-business-vehicles'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { BusinessVehicle } from '@/lib/services/api/models/vehicle.models'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export default function VehicleList() {
  const { vehicles, isLoading, isError, error, isEmpty } = useBusinessVehicles()

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-60">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2 text-gray-600">Loading vehicles...</p>
      </div>
    )
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          {error?.message || 'Failed to load vehicles. Please try again later.'}
        </AlertDescription>
      </Alert>
    )
  }

  if (isEmpty) {
    return (
      <div className="bg-gray-50 p-6 rounded-md text-center">
        <p className="text-gray-600 mb-4">You don&apos;t have any vehicles yet.</p>
        <Link href="/host/onboarding/vehicle/">
          <Button>Add Your First Vehicle</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-4">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vehicles.map((vehicle: BusinessVehicle) => {
          // Calculate price data
          const basePrice = (vehicle.basePrice / 100).toFixed(2)
          const marketPrice = (vehicle.suggestedMarketPrice / 100).toFixed(2)
          const priceDelta = (vehicle.priceDelta / 100).toFixed(2)
          
          // Determine price tag
          let tagColor = '';
          switch(vehicle.tag) {
            case 'MARKET_SMART':
              tagColor = 'bg-green-100 text-green-800';
              break;
            case 'ABOVE_MARKET':
              tagColor = 'bg-red-100 text-red-800';
              break;
            case 'BELOW_MARKET':
              tagColor = 'bg-blue-100 text-blue-800';
              break;
          }
          
          return (
            <Card key={vehicle.id} className="overflow-hidden border border-gray-200 hover:shadow-md transition-shadow">
          <div className="relative h-48 w-full">
            {vehicle.images && vehicle.images.length > 0 ? (
              <Image
                src={`${process.env.NEXT_PUBLIC_BASE_IMAGE_URL}/${vehicle.images[0].relativePath}`}
                alt={`${vehicle.modelYear} ${vehicle.make} ${vehicle.model}`}
                fill
                className="object-cover"
              />
            ) : (
              <div className="h-full w-full bg-gray-200 flex items-center justify-center">
                <p className="text-gray-500">No image available</p>
              </div>
            )}
                {vehicle.tag && (
                  <div className="absolute top-2 right-2">
                    <Badge className={`${tagColor}`}>{vehicle.tag}</Badge>
                  </div>
                )}
          </div>
          <div className="p-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-500">ID: {vehicle.id || 'N/A'}</span>
                </div>
            <h3 className="text-lg font-semibold">
                  {vehicle.modelYear || 'N/A'} {vehicle.make || 'N/A'} {vehicle.model || 'N/A'}
            </h3>
                <p className="text-sm text-gray-600 mb-3">
              {vehicle.trim && <span className="mr-2">{vehicle.trim}</span>}
                  <Badge variant="outline" className="font-normal">
                {vehicle.vehicleStatus || 'Available'}
                  </Badge>
                </p>
                
                <div className="space-y-1 text-sm mb-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Host Price:</span>
                    <span className="font-semibold">${basePrice}/day</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Market Price:</span>
                    <span className="font-semibold">${marketPrice}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Price Delta:</span>
                    <span className={`font-semibold ${
                      priceDelta !== 'N/A' 
                        ? parseFloat(priceDelta) > 0 
                          ? 'text-red-600' 
                          : parseFloat(priceDelta) < 0 
                            ? 'text-green-600' 
                            : '' 
                        : ''
                    }`}>
                      {priceDelta !== 'N/A' ? `$${priceDelta}` : priceDelta}
              </span>
                  </div>
                </div>
                
            <div className="mt-4 flex gap-2">
              <Link href={`/host/vehicle/${vehicle.id}`} className="flex-1">
                    <Button variant="outline" className="w-full">View</Button>
              </Link>
              <Link href={`/host/vehicle/${vehicle.id}/edit`} className="flex-1">
                <Button variant="outline" className="w-full">Edit</Button>
              </Link>
            </div>
          </div>
        </Card>
          )
        })}
      </div>
    </div>
  )
} 