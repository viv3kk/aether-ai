'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { useBusinessVehicleDetails } from '@/lib/hooks/use-business-vehicle-details';
import { BusinessVehicleDetails } from '@/lib/services/api/models/vehicle.models';
import { DiscountSection } from './DiscountSection';
import { DISCOUNT_TIERS, DiscountCategory, DiscountsMap } from './types';

interface DiscountsProps {
  vehicle: BusinessVehicleDetails;
}

export default function Discounts({ vehicle }: DiscountsProps) {
  const {
    updateDiscounts,
    isUpdating,
    discounts: apiDiscounts,
    isDiscountsLoading
  } = useBusinessVehicleDetails();

  const basePrice = vehicle.pricing.basePriceInCents / 100;
  const [editingTier, setEditingTier] = useState<{ category: string; index: number } | null>(null);

  const [discounts, setDiscounts] = useState<DiscountsMap>({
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
  });

  useEffect(() => {
    if (apiDiscounts) {
      setDiscounts(prev => ({
        daily: [{ ...prev.daily[0], discount: apiDiscounts.threeDaysDiscount }],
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
      }));
    }
  }, [apiDiscounts]);

  if (isDiscountsLoading) {
    return (
      <Card className="p-5 h-full">
        <div className="flex items-center justify-center h-32">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span className="ml-2">Loading discount settings...</span>
        </div>
      </Card>
    );
  }

  const handleSave = async () => {
    const payload: Record<string, number> = {};
    Object.values(discounts).flat().forEach(t => {
      payload[t.apiKey] = t.discount;
    });
    await updateDiscounts(payload);
    setEditingTier(null);
  };

  const handleChange = (category: DiscountCategory, index: number, value: number[]) => {
  setDiscounts(prev => ({
    ...prev,
    [category]: prev[category].map((tier, i) =>
      i === index ? { ...tier, discount: value[0] } : tier
    )
  }));
};

  return (
    <div className="space-y-4 mb-6">
      <h2 className="text-2xl font-bold">Discounts</h2>
      <p className="text-[#6B7280] mb-6 text-[20px] font-medium">
        Offer percentage-based discounts on longer bookings to attract more guests and increase your earnings.
      </p>
      {(DISCOUNT_TIERS).map(category => (
        <DiscountSection
          key={category}
          title={`${category.charAt(0).toUpperCase()}${category.slice(1)} Trips`}
          category={category}
          discounts={discounts[category]}
          onChange={(index, val) => handleChange(category, index, val)}
          onSave={handleSave}
          isUpdating={isUpdating}
          basePrice={basePrice}
          isEditingGlobal={!!editingTier}
          editingIndex={editingTier?.category === category ? editingTier.index : null}
          onEdit={(index) => setEditingTier({ category, index })}
          onCancel={() => setEditingTier(null)}
        />
      ))}
    </div>
  );
}
