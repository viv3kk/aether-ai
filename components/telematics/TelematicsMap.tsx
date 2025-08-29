'use client'

import React, { useState, useEffect } from 'react'
import { APIProvider, Map, Marker } from '@vis.gl/react-google-maps'
import { MapPin } from 'lucide-react'

interface TelematicsMapProps {
  address?: string
  coordinates?: {
    lat: number
    lng: number
  }
  className?: string
}

const DEFAULT_COORDINATES = { lat: 37.7749, lng: -122.4194 }

export default function TelematicsMap({ address, coordinates, className = '' }: TelematicsMapProps) {
  const [mapCoordinates, setMapCoordinates] = useState(coordinates || DEFAULT_COORDINATES)

  useEffect(() => {
    if (coordinates) {
      setMapCoordinates(coordinates)
    }
  }, [coordinates])

  const googleMapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

  if (!googleMapsApiKey) {
    return (
      <div className={`border-2 border-dashed border-gray-300 bg-gray-50 rounded-lg p-8 flex flex-col items-center justify-center ${className}`}>
        <MapPin className="w-12 h-12 text-gray-400 mb-3" />
        <p className="text-gray-500 text-sm">Google Maps API key not configured</p>
      </div>
    )
  }

  return (
    <div 
      className={`rounded-lg ${className}`} 
      style={{ 
        height: '256px', 
        minHeight: '256px', 
        width: '100%',
        position: 'relative',
        overflow: 'visible',
        pointerEvents: 'auto'
      }}
    >
      <APIProvider apiKey={googleMapsApiKey}>
        <Map
          defaultCenter={mapCoordinates}
          defaultZoom={15}
          style={{ width: '100%', height: '100%' }}
          disableDefaultUI={true}
          zoomControl={false}
          streetViewControl={false}
          fullscreenControl={false}
          mapTypeControl={false}
          scrollwheel={true}
          gestureHandling="greedy"
        >
          <Marker
            position={mapCoordinates}
            title={address || 'Vehicle Location'}
          />
        </Map>
      </APIProvider>
    </div>
  )
}
