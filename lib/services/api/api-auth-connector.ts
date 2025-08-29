'use client'

import { registerAuthTokenGetter } from './interceptors/request.interceptor'
import { useAuth } from '@/lib/zustand'
import { useEffect } from 'react'

/**
 * Gets auth token directly from localStorage when Zustand store is not yet hydrated
 * This is a fallback for API requests when cookies are not used or available
 */
function getAuthTokenFromStorage(): string | null {
  if (typeof window === 'undefined') return null;
  
  try {
    const persistedState = localStorage.getItem('ht-web-storage');
    
    if (!persistedState) {
      console.log('No persisted state found in localStorage');
      return null;
    }
    
    const parsedState = JSON.parse(persistedState);
    
    if (!parsedState?.state?.authKey) {
      console.log('No auth token found in persisted state');
      return null;
    }
    
    console.log('Successfully retrieved auth token from localStorage');
    return parsedState.state.authKey;
  } catch (error) {
    console.error('Error reading auth token from localStorage:', error);
    return null;
  }
}

// Initialize token getter right away with the localStorage check
// This provides a fallback for API requests when cookies aren't available
// This is especially important for early API requests before the component mounts
if (typeof window !== 'undefined') {
  registerAuthTokenGetter(() => getAuthTokenFromStorage());
}

/**
 * ApiAuthConnector component that connects API interceptors with Zustand auth store.
 * This component provides the auth token as a fallback when HttpOnly cookies are not available.
 * With HttpOnly cookies enabled on the backend, this serves as a secondary auth mechanism.
 */
export function ApiAuthConnector() {
  const { authKey } = useAuth()
  
  // Update the token getter when authKey changes
  useEffect(() => {
    registerAuthTokenGetter(() => {
      // First try the Zustand store
      if (authKey) {
        console.log('Using auth token from Zustand store as fallback to cookies');
        return authKey;
      }
      
      // If not in Zustand (might be during hydration), try localStorage directly
      if (typeof window !== 'undefined') {
        const storageToken = getAuthTokenFromStorage();
        if (storageToken) {
          console.log('Using auth token from localStorage as fallback to cookies');
          return storageToken;
        }
      }
      
      // In SSR, we need to be careful about accessing Zustand
      if (typeof window === 'undefined') {
        return null; // In SSR, there's no auth state
      }
      
      console.log('No auth token found, relying on HttpOnly cookies for authentication');
      return null;
    })
  }, [authKey])
  
  // This component doesn't render anything
  return null
} 