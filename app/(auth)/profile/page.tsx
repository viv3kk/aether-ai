'use client'

import { UserProfile } from '@/components/auth'
import { useAuthProtected } from '@/lib/hooks'

export default function ProfilePage() {
  // Use the auth protection hook to redirect unauthenticated users
  useAuthProtected({ redirectUrl: '/login' })
  
  return (
    <main className="flex min-h-screen flex-col items-center justify-start p-8">
      <h1 className="text-3xl font-bold my-8">Your Profile</h1>
      
      <UserProfile />
      
      <p className="text-sm text-gray-500 max-w-md text-center mt-8">
        Your profile information is securely fetched from the API using your authentication token.
      </p>
    </main>
  )
} 