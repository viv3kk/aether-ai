'use client'

import { StoreApi, UseBoundStore } from 'zustand'

// Create a store with selectors
type WithSelectors<S> = S extends { getState: () => infer T }
  ? S & { use: { [K in keyof T]: () => T[K] } }
  : never

/**
 * Creates selectors for Zustand store
 * @param store Zustand store
 * @returns Store with selectors
 */
export function createSelectors<S extends UseBoundStore<StoreApi<object>>>(
  store: S
) {
  const storeWithSelectors = store as WithSelectors<typeof store>
  storeWithSelectors.use = {}

  // Create selectors for each state property
  const state = store.getState()
  Object.keys(state).forEach((key) => {
    const selector = key as keyof typeof state
    // Skip methods
    if (typeof state[selector] === 'function') return

    // Create selector
    Object.defineProperty(storeWithSelectors.use, selector, {
      get: () => store((s) => s[selector as keyof typeof s]),
    })
  })

  return storeWithSelectors
} 