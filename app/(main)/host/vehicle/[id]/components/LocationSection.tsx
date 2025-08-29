'use client'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { BusinessVehicleDetails } from '@/lib/services/api/models/vehicle.models'
import { ArrowRight, MapPin } from 'lucide-react'

interface LocationSectionProps {
  vehicle: BusinessVehicleDetails
}

export function LocationSection({ vehicle }: LocationSectionProps) {
  return (
    <Card className="p-5 h-full">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Location</h2>
        <Button variant="ghost" size="sm" className="flex items-center gap-1">
          Edit <ArrowRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="space-y-2">
        <div className="flex items-center mb-3">
          <MapPin className="h-5 w-5 text-primary mr-2" />
          <span className="font-medium">{vehicle.address.city}, {vehicle.address.state}</span>
        </div>
        
        <p className="grid grid-cols-2">
          <span className="text-gray-500">Street:</span>
          <span>{vehicle.address.street}</span>
        </p>
        <p className="grid grid-cols-2">
          <span className="text-gray-500">ZIP:</span>
          <span>{vehicle.address.zip}</span>
        </p>
        <p className="grid grid-cols-2">
          <span className="text-gray-500">Country:</span>
          <span>{vehicle.address.country}</span>
        </p>
      </div>
    </Card>
  )
} 