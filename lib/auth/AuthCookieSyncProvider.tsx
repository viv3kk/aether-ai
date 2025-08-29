'use client'

import { ReactNode } from 'react'
import { useAuthCookieSync } from './sync-auth-cookie'

/**
 * TEMPORARY IMPLEMENTATION
 * 
 * Provider component that synchronizes authentication state between 
 * Zustand store and cookies for middleware access.
 * 
 * @deprecated This approach uses client-accessible cookies which is not ideal for security.
 * Future implementation should use HTTP-only cookies set by the server with proper JWT validation.
 * 
 * Migration path:
 * 1. Create an API route for authentication that sets HTTP-only cookies
 * 2. Update middleware to validate those cookies directly
 * 3. Remove this synchronization mechanism entirely
 */
export function AuthCookieSyncProvider({ children }: { children: ReactNode }) {
  // This hook synchronizes the Zustand auth state with cookies
  // It doesn't render anything itself
  useAuthCookieSync()
  
  return <>{children}</>
} 