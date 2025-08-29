// 'use client';

// import { Button } from '@/components/ui/button';
// import { Card } from '@/components/ui/card';
// import { Slider } from '@/components/ui/slider';
// import { Label } from '@/components/ui/label';
// import { Badge } from '@/components/ui/badge';
// import { Loader2 } from 'lucide-react';

// interface DiscountTier {
//   days: number;
//   label: string;
//   recommendedDiscount: number;
//   discount: number;
//   apiKey: string;
// }

// interface DiscountSectionProps {
//   title: string;
//   category: string;
//   discounts: DiscountTier[];
//   onChange: (index: number, value: number[]) => void;
//   onSave: () => void;
//   isUpdating: boolean;
//   basePrice: number;
//   isEditingGlobal: boolean;
//   editingIndex: number | null;
//   onEdit: (index: number) => void;
//   onCancel: () => void;
// }

// export function DiscountSection({
//   title,
//   category,
//   discounts,
//   onChange,
//   onSave,
//   isUpdating,
//   basePrice,
//   isEditingGlobal,
//   editingIndex,
//   onEdit,
//   onCancel
// }: DiscountSectionProps) {
//   const calculateEarnings = (days: number, discountPercentage: number) => {
//     const multiplier = (100 - discountPercentage) / 100;
//     return (basePrice * days * multiplier).toFixed(2);
//   };

//   const getBadge = (discount: number, recommended: number) => {
//     if (discount < recommended - 5) return { text: 'Lower chance of bookings', variant: 'outline' as const };
//     if (discount >= recommended + 10) return { text: 'Potential revenue loss', variant: 'destructive' as const };
//     return { text: 'Good discount', variant: 'secondary' as const };
//   };

//   if (isEditingGlobal && editingIndex !== null) {
//     const tier = discounts[editingIndex];
//     const badge = getBadge(tier.discount, tier.recommendedDiscount);

//     return (
//       <div className="space-y-4 bg-blue-50/50 p-6 rounded-xl">
//         <h3 className="text-xl font-semibold">{title}</h3>
//         <p className="text-muted-foreground mb-4">
//           Offer discounts to encourage weekly bookings. Suggested discounts are based on market research to optimize your earnings.
//         </p>

//         <div className="border border-blue-500 rounded-lg bg-white p-6 space-y-4">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-base font-medium text-gray-800">{tier.label}</p>
//               <p className="text-sm text-muted-foreground">Recommended: {tier.recommendedDiscount}% off</p>
//             </div>
//             <Badge variant={badge.variant}>{badge.text}</Badge>
//           </div>

//           <div className="bg-blue-50 p-4 rounded-md">
//             <div className="flex items-center justify-between mb-2">
//               <Label>Discount: {tier.discount}%</Label>
//               <p className="text-sm font-medium text-blue-700">
//                 Take Home: ${calculateEarnings(tier.days, tier.discount)}
//               </p>
//             </div>
//             <Slider
//               value={[tier.discount]}
//               max={50}
//               step={1}
//               onValueChange={(val) => onChange(editingIndex, val)}
//             />
//             <div className="flex justify-between text-xs text-muted-foreground pt-1">
//               <span>0%</span>
//               <span>25%</span>
//               <span>50%</span>
//             </div>
//           </div>
//         </div>

//         <div className="flex justify-end gap-2 pt-4">
//           <Button variant="outline" onClick={onCancel}>Cancel</Button>
//           <Button onClick={() => onSave()} disabled={isUpdating}>
//             {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
//           </Button>
//         </div>
//       </div>
//     );
//   }

//   if (isEditingGlobal) return null; // Hide all cards when editing any tier

//   return (
//     <div className="space-y-4">
//       <h3 className="text-lg font-semibold">{title}</h3>
//       <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
//         {discounts.map((tier, i) => (
//           <Card
//             key={i}
//             className="bg-blue-50 p-4 rounded-xl border border-blue-100 shadow-sm space-y-3"
//           >
//             <p className="text-sm font-medium text-gray-800">{tier.label}</p>
//             <p className="text-green-600 font-semibold text-base">
//               {tier.discount}% off ${calculateEarnings(tier.days, tier.discount)}
//             </p>
//             <div className="flex justify-start">
//               <Button size="sm" className="text-white bg-blue-600 hover:bg-blue-700" onClick={() => onEdit(i)}>
//                 Edit
//               </Button>
//             </div>
//           </Card>
//         ))}
//       </div>
//     </div>
//   );
// }



// components/discount/DiscountSection.tsx
'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

interface DiscountTier {
  days: number;
  label: string;
  recommendedDiscount: number;
  discount: number;
  apiKey: string;
}

interface DiscountSectionProps {
  title: string;
  category: string;
  discounts: DiscountTier[];
  onChange: (index: number, value: number[]) => void;
  onSave: () => void;
  isUpdating: boolean;
  basePrice: number;
  isEditingGlobal: boolean;
  editingIndex: number | null;
  onEdit: (index: number) => void;
  onCancel: () => void;
}

export function DiscountSection({
  title,
  discounts,
  onChange,
  onSave,
  isUpdating,
  basePrice,
  isEditingGlobal,
  editingIndex,
  onEdit,
  onCancel
}: DiscountSectionProps) {
  const calculateEarnings = (days: number, discountPercentage: number) => {
    const multiplier = (100 - discountPercentage) / 100;
    return (basePrice * days * multiplier).toFixed(2);
  };

  const getBadgeStyle = (discount: number, recommended: number) => {
    if (discount < recommended - 5)
      return {
        text: 'Lower chance of bookings',
        className: 'bg-red-100 text-red-600 px-3 py-1 text-xs font-medium rounded-full'
      };
    if (discount >= recommended + 10)
      return {
        text: 'Potential revenue loss',
        className: 'bg-yellow-100 text-yellow-700 px-3 py-1 text-xs font-medium rounded-full'
      };
    return {
      text: 'Good discount',
      className: 'bg-green-100 text-green-700 px-3 py-1 text-xs font-medium rounded-full'
    };
  };

  if (isEditingGlobal && editingIndex !== null) {
    const tier = discounts[editingIndex];
    const badge = getBadgeStyle(tier.discount, tier.recommendedDiscount);

    return (
      <div className="space-y-4 bg-blue-50/50 p-6 rounded-xl">
        <h3 className="text-xl font-semibold">{title}</h3>
        <p className="text-muted-foreground mb-4">
          Offer discounts to encourage weekly bookings. Suggested discounts are based on market research to optimize your earnings.
        </p>

        <div className="border border-blue-500 rounded-lg bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-base font-medium text-gray-800">{tier.label}</p>
              <p className="text-sm text-muted-foreground">Recommended: {tier.recommendedDiscount}% off</p>
            </div>
            <span className={cn(badge.className)}>{badge.text}</span>
          </div>

          <div className="bg-blue-50 p-4 rounded-md">
            <div className="flex items-center justify-between mb-2">
              <Label>Discount: {tier.discount}%</Label>
              <p className="text-sm font-medium text-blue-700">
                Take Home: ${calculateEarnings(tier.days, tier.discount)}
              </p>
            </div>
            <Slider
              value={[tier.discount]}
              max={50}
              step={1}
              onValueChange={(val) => onChange(editingIndex, val)}
            />
            <div className="flex justify-between text-xs text-muted-foreground pt-1">
              <span>0%</span>
              <span>25%</span>
              <span>50%</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={onCancel}>Cancel</Button>
          <Button onClick={() => onSave()} disabled={isUpdating}>
            {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
          </Button>
        </div>
      </div>
    );
  }

  if (isEditingGlobal) return null;

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold cursor-default">{title}</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {discounts.map((tier, i) => (
          <Card
            key={i}
            className="bg-[#007AFF12] p-4 rounded-[10px] border border-blue-100 gap-0 shadow-sm space-y-1.5 mb-2"
          >
            <p className="text-[20px] font-medium text-gray-800 cursor-default">{tier.label}</p>
            <p className="text-green-600 font-semibold text-[20px] cursor-default">
              {tier.discount}% off ${calculateEarnings(tier.days, tier.discount)}
            </p>
            <div className="flex justify-start mt-4">
              <Button size="sm" className="text-white cursor-pointer px-[20px] bg-[#007AFF] rounded-[20px] hover:bg-blue-700" onClick={() => onEdit(i)}>
                Edit
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
