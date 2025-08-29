'use client'

import React from 'react'
import { useParams } from 'next/navigation'
import { useVehicleTelematicsOverview } from '@/lib/hooks/use-telematics'
import TelematicsOverview from './TelematicsOverview'
import TelematicsAlerts from './TelematicsAlerts'
// import TelematicsMetrics from './TelematicsMetrics'
// import TelematicsMap from './TelematicsMap'
// import TelematicsHistory from './TelematicsHistory'
import MostRecentTrip from './MostRecentTrip'

interface TelematicsDashboardProps {
  vehicleId?: string
}

export default function TelematicsDashboard({ vehicleId: propVehicleId }: TelematicsDashboardProps) {
  const params = useParams()
  const vehicleId = propVehicleId || (params?.id as string)

  // Fetch telematics overview data
  const { 
    data: telematicsInfo, 
    isLoading, 
    error 
  } = useVehicleTelematicsOverview(vehicleId, {
    enabled: !!vehicleId,
    staleTime: 30000, // 30 seconds
    refetchInterval: 60000 // 1 minute
  })

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
              <span className="text-red-600 text-lg">⚠️</span>
            </div>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Telematics Error</h3>
            <p className="text-sm text-red-700 mt-1">
              {error instanceof Error ? error.message : 'Failed to load telematics data'}
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Content Area - All sections displayed vertically */}
      <div className="space-y-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4" />
              <p className="text-gray-500">Loading telematics data...</p>
            </div>
          </div>
        ) : (
          <>
            {/* Overview Cards */}
            <TelematicsOverview 
              telematicsInfo={telematicsInfo} 
            />

            {/* Driving Alert Banner */}
            <TelematicsAlerts 
              vehicleId={vehicleId}
            />
            
            {/* Most Recent Trip Section */}
            <MostRecentTrip 
              telematicsInfo={telematicsInfo} 
            />
            
            {/* Trip Metrics */}
            {/* <TelematicsMetrics 
              telematicsInfo={telematicsInfo} 
            /> */}
            
            {/* Map Section */}
            {/* <TelematicsMap 
              telematicsInfo={telematicsInfo} 
            /> */}
            
            {/* Trip History */}
            {/* <TelematicsHistory 
              vehicleId={vehicleId}
              telematicsInfo={telematicsInfo} 
            /> */}
          </>
        )}
      </div>
    </div>
  )
} 