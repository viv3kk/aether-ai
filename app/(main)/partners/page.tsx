import { ComingSoon } from '@/components/shared/ComingSoon'

export default function PartnersPage() {
  return (
    <ComingSoon
      title="Partner with AetherAI"
      description="Join our network of service providers and grow your business. Connect with car rental operators and access a wider customer base."
      features={[
        'Dedicated partner dashboard',
        'Streamlined booking management',
        'Direct communication with operators',
        'Automated invoicing system',
        'Performance analytics',
        'Priority support access'
      ]}
      image="/images/partners-bg.jpg"
    />
  )
} 