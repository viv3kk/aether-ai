'use client'

import React, { useState } from 'react'
import { Calendar, Clock, MapPin, TrendingUp, Download } from 'lucide-react'
import { VehicleOverviewTelematicsData } from '@/lib/services/api/models/telematics.models'
import { TripData } from './types'

interface TelematicsHistoryProps {
  vehicleId: string
  telematicsInfo?: VehicleOverviewTelematicsData
}
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default function TelematicsHistory({ vehicleId, telematicsInfo }: TelematicsHistoryProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<'day' | 'week' | 'month'>('week')
  const [selectedTrip, setSelectedTrip] = useState<string | null>(null)

  // Mock trip history data - in real app this would come from the API
  const mockTrips: TripData[] = [
    {
      id: '1',
      startTime: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      endTime: new Date(Date.now() - 1.5 * 60 * 60 * 1000), // 1.5 hours ago
      distance: 15.2,
      duration: 30,
      averageSpeed: 45,
      maxSpeed: 65,
      fuelConsumption: 2.1,
      startLocation: 'San Francisco, CA',
      endLocation: 'Oakland, CA',
      route: []
    },
    {
      id: '2',
      startTime: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
      endTime: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
      distance: 8.7,
      duration: 20,
      averageSpeed: 35,
      maxSpeed: 55,
      fuelConsumption: 1.2,
      startLocation: 'Oakland, CA',
      endLocation: 'Berkeley, CA',
      route: []
    },
    {
      id: '3',
      startTime: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
      endTime: new Date(Date.now() - 23 * 60 * 60 * 1000), // 23 hours ago
      distance: 25.4,
      duration: 45,
      averageSpeed: 50,
      maxSpeed: 70,
      fuelConsumption: 3.5,
      startLocation: 'San Francisco, CA',
      endLocation: 'San Jose, CA',
      route: []
    }
  ]

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString([], { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  const exportHistory = () => {
    // Mock export functionality
    console.log('Exporting trip history...')
  }

  const totalDistance = mockTrips.reduce((sum, trip) => sum + trip.distance, 0)
  const totalDuration = mockTrips.reduce((sum, trip) => sum + trip.duration, 0)
  const averageSpeed = mockTrips.reduce((sum, trip) => sum + trip.averageSpeed, 0) / mockTrips.length

  return (
    <div className="space-y-6">
      {/* History Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Trip History</h3>
        <div className="flex items-center space-x-2">
          <button
            onClick={exportHistory}
            className="flex items-center space-x-2 px-3 py-1.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-50 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Period Filter */}
      <div className="flex items-center space-x-4">
        <span className="text-sm font-medium text-gray-700">Time Period:</span>
        <div className="flex bg-gray-100 rounded-lg p-1">
          {[
            { key: 'day', label: 'Today' },
            { key: 'week', label: 'This Week' },
            { key: 'month', label: 'This Month' }
          ].map((period) => (
            <button
              key={period.key}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              onClick={() => setSelectedPeriod(period.key as any)}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                selectedPeriod === period.key
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {period.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <MapPin className="w-4 h-4 text-blue-600" />
              </div>
            </div>
            <div className="ml-3 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Total Distance
                </dt>
                <dd className="text-lg font-semibold text-gray-900">
                  {totalDistance.toFixed(1)} mi
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <Clock className="w-4 h-4 text-green-600" />
              </div>
            </div>
            <div className="ml-3 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Total Time
                </dt>
                <dd className="text-lg font-semibold text-gray-900">
                  {formatDuration(totalDuration)}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-purple-600" />
              </div>
            </div>
            <div className="ml-3 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Avg Speed
                </dt>
                <dd className="text-lg font-semibold text-gray-900">
                  {averageSpeed.toFixed(0)} mph
                </dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* Trip List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h4 className="text-sm font-medium text-gray-900">Recent Trips</h4>
        </div>
        
        <div className="divide-y divide-gray-200">
          {mockTrips.map((trip) => (
            <div
              key={trip.id}
              className={`p-6 cursor-pointer transition-colors ${
                selectedTrip === trip.id ? 'bg-blue-50' : 'hover:bg-gray-50'
              }`}
              onClick={() => setSelectedTrip(selectedTrip === trip.id ? null : trip.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-900">
                      {formatDate(trip.startTime)}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Distance:</span>
                      <span className="ml-1 font-medium text-gray-900">{trip.distance} mi</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Duration:</span>
                      <span className="ml-1 font-medium text-gray-900">{formatDuration(trip.duration)}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Avg Speed:</span>
                      <span className="ml-1 font-medium text-gray-900">{trip.averageSpeed} mph</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Fuel:</span>
                      <span className="ml-1 font-medium text-gray-900">{trip.fuelConsumption} gal</span>
                    </div>
                  </div>
                  
                  <div className="mt-3 text-sm text-gray-600">
                    <span className="font-medium">{trip.startLocation}</span>
                    <span className="mx-2">→</span>
                    <span className="font-medium">{trip.endLocation}</span>
                  </div>
                </div>
                
                <div className="ml-4">
                  <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                    View Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {mockTrips.length === 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <div className="text-center">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-6 h-6 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No trips found</h3>
            <p className="text-gray-500">No trip data available for the selected time period.</p>
          </div>
        </div>
      )}
    </div>
  )
} 