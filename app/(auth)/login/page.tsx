'use client'

import { LoginForm, AuthFlowInfo } from '@/components/auth'
import { useAuthProtected } from '@/lib/hooks'
import { useSearchParams, useRouter } from 'next/navigation'
import { useAuth } from '@/lib/hooks'
import { useEffect, Suspense } from 'react'

function LoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectPath = searchParams.get('redirect')
  const { isAuthenticated } = useAuth()
  
  // Handle redirect after successful login
  useEffect(() => {
    if (isAuthenticated && redirectPath) {
      router.push(decodeURIComponent(redirectPath))
    }
  }, [isAuthenticated, redirectPath, router])
  
  return (
    <>
      <h1 className="text-3xl font-bold">Login</h1>
      
      <LoginForm />
      
      <p className="text-sm text-gray-500 max-w-md text-center">
        Enter your mobile number to receive an OTP for authentication.
      </p>
      
      {/* Show auth flow information including redirects and protected routes */}
      <AuthFlowInfo />
    </>
  )
}

export default function LoginPage() {
  // Use the auth protection hook to redirect authenticated users
  useAuthProtected({ onlyUnauthenticated: true, redirectUrl: '/' })
  
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 space-y-8">
      <Suspense fallback={<div>Loading...</div>}>
        <LoginContent />
      </Suspense>
    </main>
  )
} 