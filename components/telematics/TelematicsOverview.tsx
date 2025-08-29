'use client'

import React from 'react'
import { 
  Fuel, 

  Calendar, 
  Shield, 

  Wrench,
  Info
} from 'lucide-react'
import { VehicleOverviewTelematicsData } from '@/lib/services/api/models/telematics.models'

interface TelematicsOverviewProps {
  telematicsInfo?: VehicleOverviewTelematicsData
}

export default function TelematicsOverview({ telematicsInfo }: TelematicsOverviewProps) {
  const getHealthStatus = (score: number) => {
    if (score >= 80) return { status: 'Good', color: 'text-green-600', bgColor: 'bg-green-100' }
    if (score >= 60) return { status: 'Fair', color: 'text-yellow-600', bgColor: 'bg-yellow-100' }
    return { status: 'Needs Attention', color: 'text-red-600', bgColor: 'bg-red-100' }
  }

  const healthStatus = getHealthStatus(telematicsInfo?.vehicleHealthScore || 0)

  // Format last trip date
  const lastTripDate = telematicsInfo?.lastBookedAt 
    ? new Date(telematicsInfo.lastBookedAt).toLocaleDateString('en-US', { 
        month: 'long', 
        day: 'numeric' 
      })
    : 'N/A'
  
  const lastTripTime = telematicsInfo?.lastBookedAt 
    ? new Date(telematicsInfo.lastBookedAt).toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit' 
      })
    : 'N/A'

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Next Maintenance Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                <Wrench className="w-4 h-4 text-orange-600" />
              </div>
            </div>
            <div className="ml-3 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Next Maintenance
                </dt>
                <dd className="text-lg font-semibold text-gray-900">
                  N/A
                </dd>
              </dl>
            </div>
          </div>
        </div>

        {/* Last Trip Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-4 h-4 text-blue-600" />
              </div>
            </div>
            <div className="ml-3 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Last Trip
                </dt>
                <dd className="text-lg font-semibold text-gray-900">
                  {lastTripDate}
                </dd>
                <dd className="text-sm text-gray-500">
                  {lastTripTime !== 'N/A' ? `at ${lastTripTime}` : ''}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        {/* Fuel Level Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <Fuel className="w-4 h-4 text-green-600" />
              </div>
            </div>
            <div className="ml-3 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Fuel Level
                </dt>
                <dd className="text-lg font-semibold text-gray-900">
                  {telematicsInfo?.bouncieVehicleDetails?.fuelLevel ? `${telematicsInfo.bouncieVehicleDetails.fuelLevel}%` : 'N/A'}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        {/* Vehicle Health Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <Shield className="w-4 h-4 text-purple-600" />
              </div>
            </div>
            <div className="ml-3 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate flex items-center">
                  Vehicle Health Score
                  <Info className="w-3 h-3 ml-1 text-gray-400" />
                </dt>
                <dd className="text-lg font-semibold text-gray-900">
                  {telematicsInfo?.vehicleHealthScore ? `${telematicsInfo.vehicleHealthScore}/100` : 'N/A'}
                </dd>
                <dd className="text-sm text-gray-500">
                  {telematicsInfo?.vehicleHealthScore ? healthStatus.status : 'N/A'}
                </dd>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 