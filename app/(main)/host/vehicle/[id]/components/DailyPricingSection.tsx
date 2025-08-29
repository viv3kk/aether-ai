'use client'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { BusinessVehicleDetails } from '@/lib/services/api/models/vehicle.models'
import { useBusinessVehicleDetails } from '@/lib/hooks/use-business-vehicle-details'
import { ArrowRight, Check, DollarSign, Loader2, X } from 'lucide-react'
import { useState } from 'react'

interface DailyPricingSectionProps {
  vehicle: BusinessVehicleDetails
}

// Map numeric days to weekday names with proper type annotation
const DAY_NAMES: Record<string, string> = {
  '1': 'Monday',
  '2': 'Tuesday',
  '3': 'Wednesday',
  '4': 'Thursday',
  '5': 'Friday',
  '6': 'Saturday',
  '7': 'Sunday',
}

export function DailyPricingSection({ vehicle }: DailyPricingSectionProps) {
  const { updatePricing, isUpdating } = useBusinessVehicleDetails()
  const [isEditing, setIsEditing] = useState(false)
  const [dailyPrices, setDailyPrices] = useState<Record<string, number>>(
    vehicle.pricing.dailyPriceInCents ? 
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
  )
  const [basePrice, setBasePrice] = useState<number>(vehicle.pricing.basePriceInCents / 100)

  const handleEdit = () => {
    setIsEditing(true)
  }

  const handleCancel = () => {
    // Reset prices to original values
    setDailyPrices(
      Object.fromEntries(
        Object.entries(vehicle.pricing.dailyPriceInCents).map(([day, price]) => [day, price / 100])
      )
    )
    setBasePrice(vehicle.pricing.basePriceInCents / 100)
    setIsEditing(false)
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

  const handleSave = async () => {
    try {
      // Convert base price to cents
      const basePriceInCents = Math.round(basePrice * 100)
      
      // Convert daily prices to cents (actual prices, not deltas)
      const dailyPricesInCents: Record<string, number> = {}
      
      // Process each day and convert to cents
      Object.entries(dailyPrices).forEach(([day, dailyPrice]) => {
        dailyPricesInCents[day] = Math.round(dailyPrice * 100)
      })
      
      // Create the complete pricing payload with both base price and daily prices
      const pricingPayload = {
        pricing: {
          basePriceInCents,
          dailyPriceInCents: dailyPricesInCents
        }
      }
      
      console.log('Saving pricing data:', pricingPayload)
      await updatePricing(pricingPayload)
      setIsEditing(false)
    } catch (error) {
      console.error('Failed to save pricing:', error)
      // Error handling is done by the hook with toast notifications
    }
  }

  if (isEditing) {
    return (
      <Card className="p-5 h-full">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Daily Pricing</h2>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleCancel}
              disabled={isUpdating}
            >
              <X className="h-4 w-4 mr-1" /> Cancel
            </Button>
            <Button 
              size="sm"
              onClick={handleSave}
              disabled={isUpdating}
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
        </div>

        <div className="mb-4">
          <div className="flex flex-wrap gap-3 items-end">
            <div className="w-32">
              <Label htmlFor="basePrice">Base Price</Label>
              <div className="relative">
                <DollarSign className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                <Input
                  id="basePrice"
                  type="number"
                  value={basePrice}
                  onChange={(e) => handleBasePriceChange(e.target.value)}
                  className="pl-8"
                  min={0}
                  step={0.01}
                  disabled={isUpdating}
                />
              </div>
            </div>
            <Button 
              variant="secondary" 
              size="sm" 
              onClick={handleApplyBasePrice}
              disabled={isUpdating}
            >
              Apply to All Days
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
          {Array.from({ length: 7 }, (_, i) => {
            const day = (i + 1).toString()
            return (
              <div key={day} className="space-y-1">
                <Label htmlFor={`day-${day}`}>{DAY_NAMES[day]}</Label>
                <div className="relative">
                  <DollarSign className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                  <Input
                    id={`day-${day}`}
                    type="number"
                    value={dailyPrices[day] || 0}
                    onChange={(e) => handlePriceChange(day, e.target.value)}
                    className="pl-8"
                    min={0}
                    step={0.01}
                    disabled={isUpdating}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-5 h-full">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Daily Pricing</h2>
        <Button 
          variant="ghost" 
          size="sm" 
          className="flex items-center gap-1"
          onClick={handleEdit}
          disabled={isUpdating}
        >
          Edit <ArrowRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
        {Array.from({ length: 7 }, (_, i) => {
          const day = (i + 1).toString()
          const price = vehicle.pricing.dailyPriceInCents?.[day] || vehicle.pricing.basePriceInCents
          
          return (
            <div key={day} className="bg-gray-100 p-3 rounded text-center">
              <div className="text-xs text-gray-500">{DAY_NAMES[day]}</div>
              <div className="font-medium">${price / 100}</div>
            </div>
          )
        })}
      </div>
    </Card>
  )
} 