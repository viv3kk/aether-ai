'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'
import { UserStepper } from '@/components/onboarding/UserStepper'
import { StripeOnboardingModal } from '@/components/host/StripeOnboardingModal'

export default function StripeOnboardingPage() {
    //@typescript-eslint/no-unused-vars
  const [isLoading] = useState(false)
  const [showStripeModal, setShowStripeModal] = useState(true)

  const handleStripeComplete = () => {
    // TODO: Handle successful Stripe onboarding
    console.log('Stripe onboarding completed')
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-24 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-24">
      <UserStepper currentStep={4} />
      <div className="max-w-md mx-auto mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Payment Setup</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-6">
              To start accepting payments for your vehicle rentals, you need to set up your payment account with Stripe.
              This process is secure and only takes a few minutes.
            </p>
            <Button 
              className="w-full"
              onClick={() => setShowStripeModal(true)}
            >
              Set Up Payment Account
            </Button>
          </CardContent>
        </Card>
      </div>

      <StripeOnboardingModal 
        isOpen={showStripeModal}
        onClose={() => {
          setShowStripeModal(false)
          handleStripeComplete()
        }}
      />
    </div>
  )
} 