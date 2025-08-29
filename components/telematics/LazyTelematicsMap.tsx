'use client'

import React, { Suspense } from 'react'
import dynamic from 'next/dynamic'
import { MapPin } from 'lucide-react'

// Dynamically import the map component with no SSR
const TelematicsMap = dynamic(
  () => import('./TelematicsMap'),
  {
    ssr: false,
    loading: () => (
      <div className="border-2 border-dashed border-gray-300 bg-gray-50 rounded-lg p-8 flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3" />
        <p className="text-gray-500 text-sm">Loading map...</p>
      </div>
    )
  }
)

interface LazyTelematicsMapProps {
  address?: string
  coordinates?: {
    lat: number
    lng: number
  }
  className?: string
}

export default function LazyTelematicsMap({ address, coordinates, className = '' }: LazyTelematicsMapProps) {
  return (
    <Suspense fallback={
      <div className={`border-2 border-dashed border-gray-300 bg-gray-50 rounded-lg p-8 flex flex-col items-center justify-center ${className}`}>
        <MapPin className="w-12 h-12 text-gray-400 mb-3" />
        <p className="text-gray-500 text-sm">Loading map preview...</p>
      </div>
    }>
      <TelematicsMap 
        address={address}
        coordinates={coordinates}
        className={className}
      />
    </Suspense>
  )
} 