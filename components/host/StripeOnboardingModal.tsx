'use client'

import { useState } from 'react'
import {
  ResponsiveModal,
  ResponsiveModalContent,
  ResponsiveModalHeader,
  ResponsiveModalTitle,
  ResponsiveModalDescription,
} from '@/components/ui/responsive-modal'
import { Button } from '@/components/ui/button'
import { useHostOnboarding } from '@/lib/hooks/use-host-onboarding'
import { Loader2 } from 'lucide-react'

interface StripeOnboardingModalProps {
  isOpen: boolean
  onClose: () => void
}

export function StripeOnboardingModal({ isOpen, onClose }: StripeOnboardingModalProps) {
  const { initiateStripeOnboarding, isInitiatingStripeOnboarding } = useHostOnboarding()
  const [error, setError] = useState<string | null>(null)

  const handleStartStripeOnboarding = async () => {
    try {
      setError(null)
      const response = await initiateStripeOnboarding({
        refreshUrl: `${process.env.NEXT_PUBLIC_HOST_URL}/host?status=FAIL`,
        returnUrl: `${process.env.NEXT_PUBLIC_HOST_URL}/host?status=SUCCESS`
      })

      // Redirect to Stripe onboarding URL
      if (response?.onboardingUrl) {
        window.location.href = response.onboardingUrl
      } else {
        setError('Failed to get Stripe onboarding URL')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start Stripe onboarding')
    }
  }

  return (
    <ResponsiveModal open={isOpen} onOpenChange={onClose}>
      <ResponsiveModalContent>
        <ResponsiveModalHeader>
          <ResponsiveModalTitle>Complete Your Stripe Setup</ResponsiveModalTitle>
          <ResponsiveModalDescription>
            To start accepting bookings, please complete your Stripe onboarding.
          </ResponsiveModalDescription>
        </ResponsiveModalHeader>
        
        <div className="p-6">
          {error && (
            <div className="mb-4 text-sm text-red-600">
              {error}
            </div>
          )}
          
          <Button 
            onClick={handleStartStripeOnboarding}
            disabled={isInitiatingStripeOnboarding}
            className="w-full"
          >
            {isInitiatingStripeOnboarding ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Setting up Stripe...
              </>
            ) : (
              'Get Started with Stripe'
            )}
          </Button>
        </div>
      </ResponsiveModalContent>
    </ResponsiveModal>
  )
} 