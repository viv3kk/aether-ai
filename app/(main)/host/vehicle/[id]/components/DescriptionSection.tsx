'use client'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { BusinessVehicleDetails } from '@/lib/services/api/models/vehicle.models'
import { ArrowRight } from 'lucide-react'

interface DescriptionSectionProps {
  vehicle: BusinessVehicleDetails
}

export function DescriptionSection({ vehicle }: DescriptionSectionProps) {
  return (
    <Card className="p-5 h-full">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Description</h2>
        <Button variant="ghost" size="sm" className="flex items-center gap-1">
          Edit <ArrowRight className="h-4 w-4" />
        </Button>
      </div>

      <div>
        {vehicle.description ? (
          <p className="text-gray-700">{vehicle.description}</p>
        ) : (
          <p className="text-gray-500 italic">No description available. Click edit to add one.</p>
        )}
      </div>
    </Card>
  )
} 