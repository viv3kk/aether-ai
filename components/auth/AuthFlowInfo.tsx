'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

/**
 * Component that displays information about authentication flow
 * based on URL parameters
 */
export function AuthFlowInfo() {
  const searchParams = useSearchParams()
  const redirect = searchParams.get('redirect')
  const expired = searchParams.get('expired')
  
  const renderRedirectInfo = () => {
    if (!redirect) return null
    
    return (
      <div className="mt-2 text-sm text-gray-600">
        You&apos;ll be redirected to: <span className="font-medium">{decodeURIComponent(redirect)}</span> after login.
      </div>
    )
  }
  
  const renderExpiredInfo = () => {
    if (expired !== 'true') return null
    
    return (
      <div className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-md text-amber-700">
        <h3 className="font-medium">Session Expired</h3>
        <p className="text-sm mt-1">
          Your session has expired for security reasons. Please login again to continue.
        </p>
      </div>
    )
  }
  
  return (
    <div className="w-full max-w-md mx-auto">
      {renderExpiredInfo()}
      {renderRedirectInfo()}
      
      <div className="mt-8 text-xs text-gray-500">
        <h4 className="font-medium mb-1">Protected Routes</h4>
        <p>
          The following routes require authentication:
        </p>
        <ul className="list-disc pl-5 mt-1 space-y-1">
          <li><Link href="/profile" className="text-blue-600 hover:underline">/profile</Link></li>
          <li><Link href="/dashboard" className="text-blue-600 hover:underline">/dashboard</Link></li>
          <li><Link href="/bookings" className="text-blue-600 hover:underline">/bookings</Link></li>
        </ul>
      </div>
    </div>
  )
} 