'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2 } from 'lucide-react'
import { UserStepper } from '@/components/onboarding/UserStepper'
import { useUser } from '@/lib/hooks/use-user'
import { toast } from 'sonner'
import { z } from 'zod'

// Validation schema (using Zod)
const userInfoSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address')
})

export default function UserOnboardingPage() {
  const router = useRouter()
  const { updateProfile, isUpdating } = useUser()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({})

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Clear previous errors
    setErrors({})
    
    // Validate form data
    const result = userInfoSchema.safeParse({ name, email })
    
    if (!result.success) {
      const fieldErrors: { name?: string; email?: string } = {}
      result.error.errors.forEach((error) => {
        if (error.path[0] === 'name') {
          fieldErrors.name = error.message
        } else if (error.path[0] === 'email') {
          fieldErrors.email = error.message
        }
      })
      setErrors(fieldErrors)
      return
    }
    
    try {
      await updateProfile({ name, email })
      
      toast.success('Your information has been saved successfully.')
      
      // Navigate to identity verification after successful submission
      router.push('/host/onboarding/identity')
    } catch (error) {
      console.error('Error submitting form:', error)
      toast.error('Failed to save information. Please try again.')
    }
  }

  if (isUpdating) {
    return (
      <div className="container mx-auto px-4 py-24 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-24">
      <UserStepper currentStep={1} />
      <div className="max-w-md mx-auto mt-8">
        <Card>
          <CardHeader>
            <CardTitle>User Information</CardTitle>
            <p className="text-sm text-gray-600">
              Enter your basic information to get started with host onboarding.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className={errors.name ? 'border-red-500' : ''}
                  placeholder="Enter your full name"
                />
                {errors.name && (
                  <p className="text-sm text-red-500">{errors.name}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className={errors.email ? 'border-red-500' : ''}
                  placeholder="Enter your email address"
                />
                {errors.email && (
                  <p className="text-sm text-red-500">{errors.email}</p>
                )}
              </div>
              
              <Button type="submit" className="w-full" disabled={isUpdating}>
                {isUpdating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Proceed to Identity Verification'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}