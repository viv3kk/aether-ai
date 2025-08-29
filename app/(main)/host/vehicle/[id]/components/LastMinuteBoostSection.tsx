'use client'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { BusinessVehicleDetails } from '@/lib/services/api/models/vehicle.models'
import { useBusinessVehicleDetails } from '@/lib/hooks/use-business-vehicle-details'
import { Check, Loader2 } from 'lucide-react'
import { useState } from 'react'

interface LastMinuteBoostSectionProps {
  vehicle: BusinessVehicleDetails
}

export function LastMinuteBoostSection({ vehicle }: LastMinuteBoostSectionProps) {
  const { updateLastMinuteBoost, isUpdating } = useBusinessVehicleDetails()
  
  // Get the current boost percentage from vehicle data, default to 0 if not set
  const [initialBoost] = useState(vehicle.pricing.boostPricingInPercentage ?? 0)
  const [selectedBoost, setSelectedBoost] = useState(initialBoost)
  
  // Available boost percentages
  const boostOptions = [0, 3, 5, 10]
  
  // Check if any changes were made to enable/disable save button
  const hasChanges = selectedBoost !== initialBoost

  const handleSave = async () => {
    try {
      await updateLastMinuteBoost(selectedBoost)
      // Success toast is handled by the hook
    } catch (error) {
      // Error toast is handled by the hook
      console.error('Failed to save boost settings:', error)
    }
  }

  const handleBoostChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedBoost(parseInt(e.target.value, 10))
  }

  return (
    <Card className="p-5">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-lg font-semibold">Last-minute boost pricing</h2>
          <p className="text-sm text-gray-500 mt-1">
            Automatically increase your price for same-day bookings.
          </p>
        </div>
      </div>

      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-4">
        <div className="space-y-2 flex-grow">
          <div className="text-sm text-gray-500">Boost percentage</div>
          <div className="flex items-center space-x-3">
            <select
              value={selectedBoost}
              onChange={handleBoostChange}
              disabled={isUpdating}
              className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 sm:w-[180px]"
            >
              {boostOptions.map(value => (
                <option key={value} value={value}>{value}%</option>
              ))}
            </select>
            <span className="text-xs text-gray-500">Recommended: 5%</span>
          </div>
        </div>

        <Button 
          onClick={handleSave} 
          disabled={!hasChanges || isUpdating}
          className="mt-4 sm:mt-0"
        >
          {isUpdating ? (
            <>
              <Loader2 className="h-4 w-4 mr-1 animate-spin" /> Saving...
            </>
          ) : (
            <>
              <Check className="h-4 w-4 mr-1" /> Save
            </>
          )}
        </Button>
      </div>
      
      {selectedBoost > 0 && (
        <div className="mt-4 text-sm">
          <span className="text-gray-500">
            With 
            <span className="font-medium text-gray-700"> {selectedBoost}% </span>
            boost, your same-day booking price will be 
            <span className="font-medium text-gray-700"> ${((vehicle.pricing.basePriceInCents / 100) * (1 + selectedBoost / 100)).toFixed(2)} </span>
            (${vehicle.pricing.basePriceInCents / 100} + ${((vehicle.pricing.basePriceInCents / 100) * (selectedBoost / 100)).toFixed(2)})
          </span>
        </div>
      )}
    </Card>
  )
} 