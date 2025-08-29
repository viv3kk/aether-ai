'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAppStore } from '@/lib/zustand/store-provider'
import type { StoreState } from '@/lib/zustand/store'

interface UseAuthProtectedOptions {
  redirectUrl?: string
  onlyUnauthenticated?: boolean
}

/**
 * Check if user is authenticated by looking at localStorage directly
 * This prevents incorrect redirects during hydration
 */
function checkAuthInStorage(): boolean {
  if (typeof window === 'undefined') return false;
  
  try {
    const persistedState = localStorage.getItem('ht-web-storage');
    if (!persistedState) return false;
    
    const parsedState = JSON.parse(persistedState);
    return !!parsedState?.state?.isAuthenticated;
  } catch (error) {
    console.error('Error checking auth in localStorage:', error);
    return false;
  }
}

/**
 * Hook to protect routes based on authentication status
 * 
 * - If onlyUnauthenticated is true, authenticated users will be redirected
 * - If onlyUnauthenticated is false (default), unauthenticated users will be redirected
 * 
 * @param options Configuration options
 * @returns void
 */
export function useAuthProtected({
  redirectUrl = '/',
  onlyUnauthenticated = false
}: UseAuthProtectedOptions = {}) {
  const router = useRouter()
  const isAuthenticated = useAppStore((state: StoreState) => state.isAuthenticated)
  const isLoading = useAppStore((state: StoreState) => state.isLoading)
  const [initialCheckDone, setInitialCheckDone] = useState(false)
  
  // On first render, check localStorage directly to avoid incorrect redirects
  // during hydration
  useEffect(() => {
    if (typeof window !== 'undefined' && !initialCheckDone) {
      const isAuthInStorage = checkAuthInStorage();
      console.log('Initial auth check from localStorage:', isAuthInStorage);
      
      // Only redirect if we're sure about the auth state from localStorage
      if (onlyUnauthenticated) {
        // For login/signup pages: redirect authenticated users away
        if (isAuthInStorage) {
          router.push(redirectUrl);
        }
      } else {
        // For protected pages: redirect unauthenticated users to login
        if (!isAuthInStorage) {
          router.push(redirectUrl);
        }
      }
      
      setInitialCheckDone(true);
    }
  }, [initialCheckDone, onlyUnauthenticated, redirectUrl, router]);
  
  // After initial check, use the Zustand state for subsequent checks
  useEffect(() => {
    // Skip if initial check not done or still loading
    if (!initialCheckDone || isLoading) return;
    
    if (onlyUnauthenticated) {
      // For login/signup pages: redirect authenticated users away
      if (isAuthenticated) {
        router.push(redirectUrl);
      }
    } else {
      // For protected pages: redirect unauthenticated users to login
      if (!isAuthenticated) {
        router.push(redirectUrl);
      }
    }
  }, [isAuthenticated, isLoading, onlyUnauthenticated, redirectUrl, router, initialCheckDone]);
} 