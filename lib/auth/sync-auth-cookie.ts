'use client'

import { useEffect } from 'react'
import { useAppStore } from '@/lib/zustand/store-provider'
import Cookies from 'js-cookie'
import type { StoreState } from '@/lib/zustand/store'

/**
 * TEMPORARY IMPLEMENTATION
 * 
 * This hook synchronizes the authentication state between Zustand store and cookies
 * so the middleware can access authentication status without Zustand (which is client-only).
 * 
 * @deprecated This approach uses client-accessible cookies which is not ideal for security.
 * Future implementation should use HTTP-only cookies set by the server with proper JWT validation.
 * 
 * Migration path:
 * 1. Create an API route for authentication that sets HTTP-only cookies
 * 2. Update middleware to validate those cookies directly
 * 3. Remove this synchronization mechanism entirely
 */
export function useAuthCookieSync() {
  // Get authentication state from Zustand
  const authKey = useAppStore((state: StoreState) => state.authKey)
  const isAuthenticated = useAppStore((state: StoreState) => state.isAuthenticated)
  
  useEffect(() => {
    if (isAuthenticated && authKey) {
      // Set a cookie with minimal authentication info
      // DO NOT include the actual auth token in this cookie for security reasons
      // We only store authentication status for middleware to check
      Cookies.set('auth-state', 'authenticated', {
        expires: 7, // 7 days
        path: '/',
        sameSite: 'strict',
        // secure: process.env.NODE_ENV === 'production', // Only use HTTPS in production
      })
      
      // Also store last authenticated timestamp for potential expiry handling
      Cookies.set('auth-timestamp', String(Date.now()), {
        expires: 7,
        path: '/',
        sameSite: 'strict',
      })
    } else {
      // Clear cookies when logged out or not authenticated
      Cookies.remove('auth-state', { path: '/' })
      Cookies.remove('auth-timestamp', { path: '/' })
    }
  }, [isAuthenticated, authKey])
  
  // Cross-tab synchronization
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      // If localStorage auth state changes in another tab, sync cookies
      if (event.key === 'htravelss-auth') {
        try {
          const newState = JSON.parse(event.newValue || '{}')
          if (newState?.state?.isAuthenticated) {
            Cookies.set('auth-state', 'authenticated', {
              expires: 7,
              path: '/',
              sameSite: 'strict',
            })
          } else {
            Cookies.remove('auth-state', { path: '/' })
            Cookies.remove('auth-timestamp', { path: '/' })
          }
        } catch (error) {
          console.error('Error syncing auth state across tabs:', error)
        }
      }
    }
    
    // Listen for storage events (cross-tab communication)
    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])
  
  return null
} 