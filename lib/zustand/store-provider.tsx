'use client'

import { createContext, useRef, useContext, useEffect } from 'react'
import { useStore } from 'zustand'
import { createAppStore, StoreState } from './store'
import type { AppStore } from './store'

// Create a context for our store
export const StoreContext = createContext<AppStore | null>(null)

// Props for the StoreProvider
interface StoreProviderProps {
  children: React.ReactNode
  initialState?: Partial<StoreState>
}

export function StoreProvider({
  children,
  initialState,
}: StoreProviderProps) {

  
  // Create store instance once per component mount
  const storeRef = useRef<AppStore | null>(null)
  
  if (!storeRef.current) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    storeRef.current = createAppStore(initialState as any)
  }
  
  // Handle client-side hydration
  useEffect(() => {
    const handleHydration = async () => {
      if (storeRef.current && typeof window !== 'undefined') {
        try {
          // Rehydrate the store
          await storeRef.current.persist.rehydrate()
          
          // After hydration completes, set loading to false
          const state = storeRef.current.getState()
          if (state.isLoading) {
            storeRef.current.setState({ isLoading: false })
          }
        } catch (error) {
          console.error('Failed to rehydrate store:', error)
          
          // Even on error, we should stop showing loading state
          storeRef.current.setState({ isLoading: false })
        }
      }
    }
    
    handleHydration()
  }, [])
  
  // Debug state changes in development
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' && storeRef.current) {
      const unsubscribe = storeRef.current.subscribe(console.log)
      return () => unsubscribe()
    }
  }, [])
  
  return (
    <StoreContext.Provider value={storeRef.current}>
      {children}
    </StoreContext.Provider>
  )
}

// Custom hook to use the store in client components
export function useAppStore<T>(selector: (state: StoreState) => T): T {
  const store = useContext(StoreContext)
  
  if (!store) {
    throw new Error('useAppStore must be used within StoreProvider')
  }
  
  return useStore(store, selector)
}

// Selector hooks for specific slices
export const useAuth = () => {
  const store = useContext(StoreContext)
  
  if (!store) {
    throw new Error('useAuth must be used within StoreProvider')
  }
  
  // Use the store directly without creating a new object
  return useStore(store, state => state)
}

// Selector hooks for user profile
export const useUser = () => {
  const store = useContext(StoreContext)
  
  if (!store) {
    throw new Error('useUser must be used within StoreProvider')
  }
  
  // Use the store directly without creating a new object
  return useStore(store, state => state)
} 