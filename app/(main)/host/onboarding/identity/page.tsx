'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2, CheckCircle, XCircle, Clock, Shield, FileText, Camera, Lock } from 'lucide-react'
import { UserStepper } from '@/components/onboarding/UserStepper'
import { useUser } from '@/lib/hooks/use-user'
import { useStripeIdentity } from '@/lib/hooks/use-stripe-identity'

// Page states as defined in MDC documentation
type IdentityPageState = 
  | 'explanation'     // Initial: explain what verification is
  | 'initiating'      // Loading: creating verification session
  | 'verifying'       // Active: Stripe modal is open
  | 'processing'      // Waiting: Stripe is processing documents
  | 'success'         // Complete: verification successful
  | 'failed'          // Error: verification failed
  | 'pending'         // Review: manual review required
  | 'requires_action' // Additional steps needed

export default function IdentityVerificationPage() {
  const router = useRouter()
  const { profile } = useUser()
  const { 
    createVerificationAsync, 
    // isCreatingVerification, 
    // verificationData,
    // verificationError,
    // isVerificationSuccess 
  } = useStripeIdentity()
  
  const [pageState, setPageState] = useState<IdentityPageState>('explanation')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Determine initial state based on user profile
  useEffect(() => {
    if (profile?.isIdentityVerified === true) {
      setPageState('success')
    } else if (profile?.isIdentityVerified === false && profile?.identityVerificationFailedReason) {
      setPageState('failed')
      setErrorMessage(profile.identityVerificationFailedReason)
    } else if (profile?.isIdentityVerified === null) {
      setPageState('explanation')
    } else {
      setPageState('explanation')
    }
  }, [profile])

  // Handle starting verification
  const handleStartVerification = async () => {
    setPageState('initiating')
    setErrorMessage(null)
    
    try {
      const result = await createVerificationAsync({
        returnUrl: `${window.location.origin}/host/onboarding/identity`
      })
      
      // Launch Stripe modal
      await initializeStripeVerification(result.clientSecret)
    } catch (error) {
      console.error('Error starting verification:', error)
      setPageState('failed')
      setErrorMessage('Failed to start verification. Please try again.')
    }
  }

  // Initialize Stripe verification modal
  const initializeStripeVerification = async (clientSecret: string) => {
    setPageState('verifying')
    
    try {
      // Load Stripe.js dynamically
      const stripe = await loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)
      
      if (!stripe) {
        throw new Error('Failed to load Stripe')
      }
      
      const { error } = await stripe.verifyIdentity(clientSecret)
      
      if (error) {
        setPageState('failed')
        setErrorMessage(error.message || 'Verification failed')
      } else {
        setPageState('processing')
        // Check status after a short delay
        setTimeout(() => {
          window.location.reload()
        }, 2000)
      }
    } catch (error) {
      console.error('Stripe verification error:', error)
      setPageState('failed')
      setErrorMessage('Failed to initialize verification modal')
    }
  }

  // Handle continuing to next step
  const handleContinue = () => {
    if (profile?.isIdentityVerified) {
      router.push('/host/onboarding/vehicle')
    } else {
      router.push('/host/onboarding/support')
    }
  }

  // Load Stripe.js
  const loadStripe = async (publishableKey: string) => {
    if (typeof window === 'undefined') return null
    
    // Dynamically import Stripe
    const { loadStripe: stripeLoader } = await import('@stripe/stripe-js')
    return stripeLoader(publishableKey)
  }

  // Render content based on current state
  const renderContent = () => {
    switch (pageState) {
      case 'explanation':
        return <ExplanationContent onStart={handleStartVerification} />
      case 'initiating':
        return <InitiatingContent />
      case 'verifying':
        return <VerifyingContent />
      case 'processing':
        return <ProcessingContent />
      case 'success':
        return <SuccessContent onContinue={handleContinue} profile={profile} />
      case 'failed':
        return <FailedContent onRetry={handleStartVerification} errorMessage={errorMessage} />
      case 'pending':
        return <PendingContent onContinue={handleContinue} />
      default:
        return <ExplanationContent onStart={handleStartVerification} />
    }
  }

  return (
    <div className="container mx-auto px-4 py-24">
      <UserStepper currentStep={2} />
      <div className="max-w-2xl mx-auto mt-8">
        {renderContent()}
      </div>
    </div>
  )
}

// Explanation State Component
function ExplanationContent({ onStart }: { onStart: () => void }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-6 w-6 text-blue-600" />
          Verify Your Identity
        </CardTitle>
        <p className="text-gray-600">
          Quick and secure verification to become a trusted host
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Benefits */}
        <div>
          <h3 className="font-semibold mb-3">Why verify your identity?</h3>
          <ul className="space-y-2">
            {[
              'Build trust with potential guests',
              'Comply with legal requirements',
              'Protect our community from fraud',
              'Access all host features'
            ].map((benefit, index) => (
              <li key={index} className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm">{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Requirements */}
        <div>
          <h3 className="font-semibold mb-3">What you&apos;ll need:</h3>
          <ul className="space-y-2">
            {[
              { icon: FileText, text: 'Government-issued photo ID (driver\'s license, passport, or national ID)' },
              { icon: Clock, text: '2-3 minutes of your time' },
              { icon: Camera, text: 'Good lighting for clear photos' }
            ].map((item, index) => (
              <li key={index} className="flex items-center gap-2">
                <item.icon className="h-4 w-4 text-blue-600" />
                <span className="text-sm">{item.text}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Security */}
        <div className="bg-blue-50 p-4 rounded-lg">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <Lock className="h-4 w-4 text-blue-600" />
            Your data is secure
          </h3>
          <ul className="space-y-1 text-sm text-gray-700">
            <li>• Verification is handled by Stripe, a trusted payment processor</li>
            <li>• Your documents are encrypted and securely stored</li>
            <li>• We never see your full document details</li>
            <li>• You can request data deletion at any time</li>
          </ul>
        </div>

        <Button onClick={onStart} className="w-full" size="lg">
          Start Identity Verification
        </Button>
      </CardContent>
    </Card>
  )
}

// Initiating State Component
function InitiatingContent() {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-4" />
        <h3 className="text-lg font-semibold mb-2">Creating verification session...</h3>
        <p className="text-gray-600 text-center">
          Please wait while we set up your identity verification.
        </p>
      </CardContent>
    </Card>
  )
}

// Verifying State Component
function VerifyingContent() {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-12">
        <div className="animate-pulse">
          <Shield className="h-12 w-12 text-blue-600 mb-4" />
        </div>
        <h3 className="text-lg font-semibold mb-2">Verification in progress</h3>
        <p className="text-gray-600 text-center">
          Please complete the verification process in the Stripe modal.
        </p>
      </CardContent>
    </Card>
  )
}

// Processing State Component
function ProcessingContent() {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-4" />
        <h3 className="text-lg font-semibold mb-2">Processing your verification...</h3>
        <p className="text-gray-600 text-center">
          This usually takes just a few moments. Please don&apos;t refresh the page.
        </p>
      </CardContent>
    </Card>
  )
}

// Success State Component
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function SuccessContent({ onContinue, profile }: { onContinue: () => void; profile: any }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-12">
        <CheckCircle className="h-16 w-16 text-green-600 mb-4" />
        <h3 className="text-xl font-semibold mb-2 text-green-700">
          Identity Verified Successfully! ✅
        </h3>
        <p className="text-gray-600 text-center mb-4">
          Your identity has been confirmed. You&apos;re now ready to list your vehicle.
        </p>
        
        {profile?.identityVerifiedAt && (
          <p className="text-sm text-gray-500 mb-6">
            Verified on {new Date(profile.identityVerifiedAt).toLocaleDateString()}
          </p>
        )}

        <div className="w-full max-w-md space-y-3 mb-6">
          <h4 className="font-semibold text-center">Next steps:</h4>
          <ul className="space-y-2">
            {[
              'Add your vehicle information',
              'Set your pricing and availability',
              'Start hosting and earning'
            ].map((step, index) => (
              <li key={index} className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm font-semibold">
                  {index + 1}
                </div>
                <span className="text-sm">{step}</span>
              </li>
            ))}
          </ul>
        </div>

        <Button onClick={onContinue} className="w-full" size="lg">
          Continue to Vehicle Information
        </Button>
      </CardContent>
    </Card>
  )
}

// Failed State Component
function FailedContent({ onRetry, errorMessage }: { onRetry: () => void; errorMessage: string | null }) {
  return (
    <Card>
      <CardContent className="py-12">
        <div className="flex flex-col items-center text-center">
          <XCircle className="h-16 w-16 text-red-600 mb-4" />
          <h3 className="text-xl font-semibold mb-2 text-red-700">
            Verification Could Not Be Completed
          </h3>
          
          {errorMessage && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 w-full">
              <p className="text-red-700 text-sm">{errorMessage}</p>
            </div>
          )}

          <div className="w-full max-w-md space-y-4 mb-6">
            <div>
              <h4 className="font-semibold mb-2">Common issues:</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Document image was unclear or blurry</li>
                <li>• Document type not supported</li>
                <li>• Information doesn&apos;t match</li>
                <li>• Technical issue during upload</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-2">Tips for success:</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Ensure good lighting when taking photos</li>
                <li>• Use a supported document type</li>
                <li>• Double-check all information is visible</li>
                <li>• Try again with a different device</li>
              </ul>
            </div>
          </div>

          <div className="flex gap-3 w-full">
            <Button onClick={onRetry} className="flex-1">
              Try Verification Again
            </Button>
            <Button variant="outline" className="flex-1">
              Contact Support
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Pending State Component
function PendingContent({ onContinue }: { onContinue: () => void }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-12">
        <Clock className="h-16 w-16 text-yellow-600 mb-4" />
        <h3 className="text-xl font-semibold mb-2 text-yellow-700">
          Verification Under Review
        </h3>
        <p className="text-gray-600 text-center mb-4">
          Your documents are being reviewed by our verification partner.
        </p>
        
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 w-full">
          <p className="text-yellow-800 text-sm text-center">
            <strong>Timeline:</strong> This usually takes 1-2 business days
          </p>
        </div>

        <div className="w-full max-w-md space-y-3 mb-6">
          <h4 className="font-semibold text-center">What happens next:</h4>
          <ul className="space-y-2 text-sm text-gray-600">
            <li>• You&apos;ll receive an email when review is complete</li>
            <li>• You can continue with other onboarding steps</li>
            <li>• Some features may be limited until verification completes</li>
          </ul>
        </div>

        <Button onClick={onContinue} className="w-full" size="lg">
          Continue to Vehicle Information
        </Button>
      </CardContent>
    </Card>
  )
} 