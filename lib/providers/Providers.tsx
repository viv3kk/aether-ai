'use client'

import { ReactNode } from 'react'
import { StoreProvider } from '@/lib/zustand'
import { ApiAuthConnector } from '@/lib/services/api/api-auth-connector'
import { StoreState } from '@/lib/zustand'
import { QueryClientProvider } from './QueryClientProvider'
import { AuthCookieSyncProvider } from '@/lib/auth/AuthCookieSyncProvider'

interface ProvidersProps {
  children: ReactNode
  initialState?: Partial<StoreState>
}

/**
 * Root providers component that combines all providers needed for the app
 * This will provide Zustand store, React Query, and connect API client
 */
export function Providers({ children, initialState }: ProvidersProps) {
  return (
    <StoreProvider initialState={initialState}>
      {/* Connect Zustand auth store with API client */}
      <ApiAuthConnector />
      
      {/* Sync auth state with cookies for middleware (temporary solution) */}
      <AuthCookieSyncProvider>
        {/* Provide React Query client */}
        <QueryClientProvider>
          {children}
        </QueryClientProvider>
      </AuthCookieSyncProvider>
    </StoreProvider>
  )
} 