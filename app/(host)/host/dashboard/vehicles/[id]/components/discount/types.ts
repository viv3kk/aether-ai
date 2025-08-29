export const DISCOUNT_TIERS = ['daily', 'weekly', 'monthly'] as const;
export type DiscountCategory = typeof DISCOUNT_TIERS[number];

export interface DiscountTier {
  days: number;
  label: string;
  recommendedDiscount: number;
  discount: number;
  apiKey: string;
}

export type DiscountsMap = {
  [K in DiscountCategory]: DiscountTier[];
};
