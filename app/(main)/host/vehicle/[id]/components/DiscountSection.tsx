'use client'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { BusinessVehicleDetails } from '@/lib/services/api/models/vehicle.models'
import { useBusinessVehicleDetails } from '@/lib/hooks/use-business-vehicle-details'
import { ArrowLeft, ArrowRight, Check, Loader2, X, ExternalLink } from 'lucide-react'
import { useState, useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import React from 'react'

// Remove or comment out the DiscountTier import if it's not used
// import { DiscountTier } from '@/lib/services/api/models/discount.models'

interface DiscountSectionProps {
  vehicle: BusinessVehicleDetails
}

type DiscountCategory = 'daily' | 'weekly' | 'monthly'

export function DiscountSection({ vehicle }: DiscountSectionProps) {
  const { updateDiscounts, isUpdating, discounts: apiDiscounts, isDiscountsLoading } = useBusinessVehicleDetails()
  const [isEditing, setIsEditing] = useState(false)
  const [activeCategory, setActiveCategory] = useState<DiscountCategory | null>(null)
  const basePrice = vehicle.pricing.basePriceInCents / 100
  
  // Initialize discount data from API or use defaults
  const [discounts, setDiscounts] = useState({
    daily: [
      { days: 3, label: '3-day trips', recommendedDiscount: 5, discount: apiDiscounts?.threeDaysDiscount ?? 5, apiKey: 'threeDaysDiscount' },
    ],
    weekly: [
      { days: 7, label: '1-week trips', recommendedDiscount: 15, discount: apiDiscounts?.oneWeekDiscount ?? 15, apiKey: 'oneWeekDiscount' },
      { days: 14, label: '2-week trips', recommendedDiscount: 20, discount: apiDiscounts?.twoWeekDiscount ?? 20, apiKey: 'twoWeekDiscount' },
      { days: 21, label: '3-week trips', recommendedDiscount: 25, discount: apiDiscounts?.threeWeekDiscount ?? 25, apiKey: 'threeWeekDiscount' },
    ],
    monthly: [
      { days: 30, label: '1-month trips', recommendedDiscount: 25, discount: apiDiscounts?.oneMonthDiscount ?? 25, apiKey: 'oneMonthDiscount' },
      { days: 60, label: '2-month trips', recommendedDiscount: 30, discount: apiDiscounts?.twoMonthDiscount ?? 30, apiKey: 'twoMonthDiscount' },
      { days: 90, label: '3-month trips', recommendedDiscount: 35, discount: apiDiscounts?.threeMonthDiscount ?? 35, apiKey: 'threeMonthDiscount' },
    ]
  })

  // Update local state when API data changes
  useEffect(() => {
    if (apiDiscounts) {
      setDiscounts(prev => ({
        daily: [
          { ...prev.daily[0], discount: apiDiscounts.threeDaysDiscount },
        ],
        weekly: [
          { ...prev.weekly[0], discount: apiDiscounts.oneWeekDiscount },
          { ...prev.weekly[1], discount: apiDiscounts.twoWeekDiscount },
          { ...prev.weekly[2], discount: apiDiscounts.threeWeekDiscount },
        ],
        monthly: [
          { ...prev.monthly[0], discount: apiDiscounts.oneMonthDiscount },
          { ...prev.monthly[1], discount: apiDiscounts.twoMonthDiscount },
          { ...prev.monthly[2], discount: apiDiscounts.threeMonthDiscount },
        ]
      }))
    }
  }, [apiDiscounts])

  // Show loading state
  if (isDiscountsLoading) {
    return (
      <Card className="p-5 h-full">
        <div className="flex items-center justify-center h-32">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span className="ml-2">Loading discount settings...</span>
        </div>
      </Card>
    )
  }

  const handleEdit = (category: DiscountCategory) => {
    setActiveCategory(category)
    setIsEditing(true)
  }

  const handleCancel = () => {
    setActiveCategory(null)
    setIsEditing(false)
  }

  const handleSave = async () => {
    try {
      // Build the discount payload from current state
      const discountPayload: Record<string, number> = {}
      
      // Collect all discount values with their API keys
      Object.values(discounts).flat().forEach(tier => {
        discountPayload[tier.apiKey] = tier.discount
      })
      
      // Call the API to update discounts
      await updateDiscounts(discountPayload)
      
      // Success handling is done by the hook
      setIsEditing(false)
      setActiveCategory(null)
    } catch (error) {
      // Error handling is done by the hook
      console.error('Failed to save discounts:', error)
    }
  }

  const handleDiscountChange = (category: DiscountCategory, dayIndex: number, value: number[]) => {
    setDiscounts(prev => ({
      ...prev,
      [category]: prev[category].map((tier, idx) => 
        idx === dayIndex ? { ...tier, discount: value[0] } : tier
      )
    }))
  }

  // Calculate take-home earnings based on trip duration and discount
  const calculateEarnings = (days: number, discountPercentage: number) => {
    const discountMultiplier = (100 - discountPercentage) / 100
    return (basePrice * days * discountMultiplier).toFixed(2)
  }

  const getBadgeInfo = (discount: number, recommended: number) => {
    if (discount < recommended - 5) {
      return {
        text: 'Lower chance of booking',
        variant: 'outline' as const
      }
    } else if (discount >= recommended + 10) {
      return {
        text: 'Potential revenue loss',
        variant: 'destructive' as const
      }
    }
    return {
      text: 'Good discount',
      variant: 'secondary' as const
    }
  }

  // Render edit mode for the selected discount category
  if (isEditing && activeCategory) {
    const categoryData = discounts[activeCategory]
    const categoryTitle = activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)
    
    return (
      <Card className="p-5 h-full">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="sm" 
              className="flex items-center gap-1 p-0 h-auto"
              onClick={handleCancel}
              disabled={isUpdating}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h2 className="text-lg font-semibold">{categoryTitle} Trip Discounts</h2>
          </div>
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
        
        <p className="text-gray-500 mb-6">
          Offer discounts to encourage {activeCategory} bookings. 
          Suggested discounts are based on market research to optimize your earnings.
        </p>
        
        <div className="space-y-8">
          {categoryData.map((tier, idx) => {
            const badgeInfo = getBadgeInfo(tier.discount, tier.recommendedDiscount)
            
            return (
              <div key={`${activeCategory}-${tier.days}`} className="space-y-4">
                <div className="flex flex-wrap justify-between items-center">
                  <div className="space-y-1">
                    <div className="font-medium">{tier.label}</div>
                    <div className="text-sm text-gray-500">
                      Recommended: {tier.recommendedDiscount}% off
                    </div>
                  </div>
                  <Badge variant={badgeInfo.variant}>
                    {badgeInfo.text}
                  </Badge>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label>Discount: {tier.discount}%</Label>
                    <div className="text-sm font-semibold">
                      Take home: ${calculateEarnings(tier.days, tier.discount)}
                    </div>
                  </div>
                  <Slider
                    defaultValue={[tier.discount]}
                    max={50}
                    step={1}
                    className="my-4" 
                    onValueChange={(value) => handleDiscountChange(activeCategory, idx, value)}
                    disabled={isUpdating}
                  />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>0%</span>
                    <span>25%</span>
                    <span>50%</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </Card>
    )
  }

  // Default view showing all discount categories
  return (
    <Card className="p-5 h-full">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Attract longer trips (Discounts)</h2>
        <Button 
          variant="link" 
          size="sm" 
          className="flex items-center gap-1 text-blue-600 p-0"
        >
          Learn more <ExternalLink className="h-3 w-3" />
        </Button>
      </div>
      
      <p className="text-gray-500 mb-6">
        Offer percentage-based discounts on longer bookings to attract more guests and increase your earnings.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Daily Trips Card */}
        <Card className="p-4 border border-gray-200 hover:border-gray-300 transition-all">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-medium">Daily Trips</h3>
              <p className="text-sm text-gray-500 mt-1">3-5 day bookings</p>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => handleEdit('daily')}
              disabled={isUpdating}
              className="text-blue-600 p-0 h-8"
            >
              Edit <ArrowRight className="h-3 w-3 ml-1" />
            </Button>
          </div>
          
          <div className="mt-4 space-y-2">
            {discounts.daily.map((discount) => (
              <div key={`summary-daily-${discount.days}`} className="flex justify-between">
                <span className="text-sm">{discount.label}: <span className="font-medium">{discount.discount}% off</span></span>
                <span className="text-sm font-medium">${calculateEarnings(discount.days, discount.discount)}</span>
              </div>
            ))}
          </div>
        </Card>
        
        {/* Weekly Trips Card */}
        <Card className="p-4 border border-gray-200 hover:border-gray-300 transition-all">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-medium">Weekly Trips</h3>
              <p className="text-sm text-gray-500 mt-1">1-3 week bookings</p>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => handleEdit('weekly')}
              disabled={isUpdating}
              className="text-blue-600 p-0 h-8"
            >
              Edit <ArrowRight className="h-3 w-3 ml-1" />
            </Button>
          </div>
          
          <div className="mt-4 space-y-2">
            {discounts.weekly.map((discount) => (
              <div key={`summary-weekly-${discount.days}`} className="flex justify-between">
                <span className="text-sm">{discount.label}: <span className="font-medium">{discount.discount}% off</span></span>
                <span className="text-sm font-medium">${calculateEarnings(discount.days, discount.discount)}</span>
              </div>
            ))}
          </div>
        </Card>
        
        {/* Monthly Trips Card */}
        <Card className="p-4 border border-gray-200 hover:border-gray-300 transition-all">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-medium">Monthly Trips</h3>
              <p className="text-sm text-gray-500 mt-1">1-3 month bookings</p>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => handleEdit('monthly')}
              disabled={isUpdating}
              className="text-blue-600 p-0 h-8"
            >
              Edit <ArrowRight className="h-3 w-3 ml-1" />
            </Button>
          </div>
          
          <div className="mt-4 space-y-2">
            {discounts.monthly.map((discount) => (
              <div key={`summary-monthly-${discount.days}`} className="flex justify-between">
                <span className="text-sm">{discount.label}: <span className="font-medium">{discount.discount}% off</span></span>
                <span className="text-sm font-medium">${calculateEarnings(discount.days, discount.discount)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </Card>
  )
} 