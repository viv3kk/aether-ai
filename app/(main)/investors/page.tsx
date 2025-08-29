import { ComingSoon } from '@/components/shared/ComingSoon'

export default function InvestPage() {
  return (
    <ComingSoon
      title="Invest in the Future of Car Rentals"
      description="Turn your vehicles into passive income generators. Let us handle the operations while you watch your investment grow."
      features={[
        'Guaranteed monthly returns',
        'Real-time vehicle tracking and status',
        'Comprehensive insurance coverage',
        'Professional fleet management',
        'Transparent earnings dashboard',
        'Flexible investment terms'
      ]}
      image="/images/invest-bg.jpg"
    />
  )
} 