import { Metadata } from 'next'
import { Suspense } from 'react'
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query'
import { filterService } from '@/lib/services/api/services/filter.service'
import { vehicleService } from '@/lib/services/api/services/vehicle.service'
import { addDaysToNowAsEpoch } from '@/lib/utils/time'
import FindCarsPage from './page.client'

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Find Car Rentals Near You',
    description: 'Browse and book from thousands of vehicles across the country.',
  }
}

export default async function Page() {
  // Initialize React Query client with proper caching configuration
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        // Prevent refetching on mount or window focus
        refetchOnMount: false,
        refetchOnWindowFocus: false,
        // Cache data for 5 minutes
        staleTime: 5 * 60 * 1000,
        // Keep cached data for 10 minutes
        gcTime: 10 * 60 * 1000
      }
    }
  })
  
  // Pre-fetch filters with explicit cache settings
  await queryClient.prefetchQuery({
    queryKey: ['filters', 'public', 'vehicle'],
    queryFn: () => filterService.getPublicVehicleFilters(),
    staleTime: 5 * 60 * 1000 // 5 minutes
  })
  
  // Default search options for initial SSR load
  const defaultSearchOptions = {
    location: { lat: 32.833398, lon: -96.76919, radiusMeters: 10000 }, // Dallas area
    fromEpoch: addDaysToNowAsEpoch(1), // Tomorrow
    toEpoch: addDaysToNowAsEpoch(2), // Day after tomorrow
    priceRange: { min: 50, max: 1000 } // FIX: This should driven dynamically by the filter API.
  }
  
  // Pre-fetch vehicles with default search options
  await queryClient.prefetchQuery({
    queryKey: ['vehicles', 'public', defaultSearchOptions],
    queryFn: () => vehicleService.getPublicVehicles(defaultSearchOptions),
    staleTime: 5 * 60 * 1000 // 5 minutes
  })
  
  // Return hydrated client component with Suspense
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Suspense fallback={<div className="p-8 text-center">Loading car filters and search results...</div>}>
        <FindCarsPage />
      </Suspense>
    </HydrationBoundary>
  )
} 