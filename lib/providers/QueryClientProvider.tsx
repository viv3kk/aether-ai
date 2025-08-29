'use client'

import { useState } from 'react'
import { QueryClient, QueryClientProvider as ReactQueryClientProvider } from '@tanstack/react-query'

interface QueryClientProviderProps {
  children: React.ReactNode
}

/**
 * QueryClientProvider for React Query
 * Configures React Query with Next.js-appropriate defaults
 */
export function QueryClientProvider({ children }: QueryClientProviderProps) {
  const [queryClient] = useState(() => 
    new QueryClient({
      defaultOptions: {
        queries: {
          // Recommended defaults for Next.js
          staleTime: 30 * 1000, // 30 seconds
          refetchOnWindowFocus: false,
          retry: 1,
        },
      },
    })
  )

  return (
    <ReactQueryClientProvider client={queryClient}>
      {children}
    </ReactQueryClientProvider>
  )
} 