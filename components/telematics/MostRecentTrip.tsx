'use client'

import React from 'react'
import { 
  Route, 
  Clock, 
  Gauge, 
  AlertTriangle, 
  TrendingUp, 
  Fuel, 
  Activity, 
  CheckCircle, 
  Battery, 
  RefreshCw, 
  Circle, 
  MapPin, 
  ExternalLink 
} from 'lucide-react'
import { VehicleOverviewTelematicsData } from '@/lib/services/api/models/telematics.models'
import LazyTelematicsMap from './LazyTelematicsMap'
import { formatEpochSeconds } from '@/lib/utils/time'

interface MostRecentTripProps {
  telematicsInfo?: VehicleOverviewTelematicsData
}

// Battery status levels with colors and labels
const getBatteryStatus = (percentage: number | string | null | undefined) => {
  if (!percentage || percentage === 'N/A' || typeof percentage === 'string') {
    return { level: 'unknown', color: 'bg-gray-500', textColor: 'text-gray-800', label: 'Unknown', badgeColor: 'bg-gray-100 text-gray-800' }
  }
  
  const numPercentage = typeof percentage === 'string' ? parseFloat(percentage) : percentage
  
  if (numPercentage >= 80) {
    return { level: 'excellent', color: 'bg-green-500', textColor: 'text-green-800', label: 'Excellent', badgeColor: 'bg-green-100 text-green-800' }
  } else if (numPercentage >= 60) {
    return { level: 'good', color: 'bg-blue-500', textColor: 'text-blue-800', label: 'Good', badgeColor: 'bg-blue-100 text-blue-800' }
  } else if (numPercentage >= 40) {
    return { level: 'fair', color: 'bg-yellow-500', textColor: 'text-yellow-800', label: 'Fair', badgeColor: 'bg-yellow-100 text-yellow-800' }
  } else if (numPercentage >= 20) {
    return { level: 'low', color: 'bg-orange-500', textColor: 'text-orange-800', label: 'Low', badgeColor: 'bg-orange-100 text-orange-800' }
  } else {
    return { level: 'critical', color: 'bg-red-500', textColor: 'text-red-800', label: 'Critical', badgeColor: 'bg-red-100 text-red-800' }
  }
}

// Fuel status levels with colors and labels
const getFuelStatus = (percentage: number | string | null | undefined) => {
  if (!percentage || percentage === 'N/A' || typeof percentage === 'string') {
    return { level: 'unknown', color: 'bg-gray-500', textColor: 'text-gray-800', label: 'Unknown', badgeColor: 'bg-gray-100 text-gray-800' }
  }
  
  const numPercentage = typeof percentage === 'string' ? parseFloat(percentage) : percentage
  
  if (numPercentage >= 80) {
    return { level: 'full', color: 'bg-green-500', textColor: 'text-green-800', label: 'Full', badgeColor: 'bg-green-100 text-green-800' }
  } else if (numPercentage >= 60) {
    return { level: 'good', color: 'bg-blue-500', textColor: 'text-blue-800', label: 'Good', badgeColor: 'bg-blue-100 text-blue-800' }
  } else if (numPercentage >= 40) {
    return { level: 'moderate', color: 'bg-yellow-500', textColor: 'text-yellow-800', label: 'Moderate', badgeColor: 'bg-yellow-100 text-yellow-800' }
  } else if (numPercentage >= 20) {
    return { level: 'low', color: 'bg-orange-500', textColor: 'text-orange-800', label: 'Low', badgeColor: 'bg-orange-100 text-orange-800' }
  } else {
    return { level: 'critical', color: 'bg-red-500', textColor: 'text-red-800', label: 'Critical', badgeColor: 'bg-red-100 text-red-800' }
  }
}

// Format last updated time with simple approach
const formatLastUpdated = (lastUpdated: string | number | null | undefined): string => {
  // If falsy value, return N/A
  console.log('lastUpdated', lastUpdated)
  if (!lastUpdated) {
    return 'N/A'
  }
  
  try {
    let date: Date
    
    // Convert to Date object
    if (typeof lastUpdated === 'number') {
      date = new Date(lastUpdated * 1000) // Assume epoch seconds
    } else {
      date = new Date(lastUpdated)
    }
    
    // Check if it's a valid date
    if (isNaN(date.getTime())) {
      return 'N/A'
    }
    
    // Return formatted date and time
    return formatEpochSeconds(Math.floor(date.getTime() / 1000), 'MMM dd, yyyy HH:mm')
  } catch (error) {
    console.error('Error parsing lastUpdated date:', lastUpdated, error)
    return 'N/A'
  }
}

export default function MostRecentTrip({ telematicsInfo }: MostRecentTripProps) {
  // Extract real data from API response
  const tripDetails = telematicsInfo?.tripDetails
  const bouncieDetails = telematicsInfo?.bouncieVehicleDetails
  
  // Get status levels for battery and fuel
  const batteryStatus = getBatteryStatus(bouncieDetails?.batteryStatus)
  const fuelStatus = getFuelStatus(bouncieDetails?.fuelLevel)
  
  // Format last trip date
  const lastTripDate = telematicsInfo?.lastBookedAt 
    ? new Date(telematicsInfo.lastBookedAt).toLocaleDateString('en-US', { 
        month: 'long', 
        day: 'numeric' 
      }) + ', ' + new Date(telematicsInfo.lastBookedAt).toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit' 
      })
    : 'N/A'

  // Format last updated using the utility function
  const lastUpdated = formatLastUpdated(bouncieDetails?.lastUpdated)

  return (
    <div className="bg-gray-50 rounded-lg p-6">
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-1">Most Recent Trip</h3>
        <p className="text-sm text-gray-600">{lastTripDate} • Trip #32</p>
      </div>

      {/* Trip Metrics Section */}
      <div className="mb-6">
        <div className="flex items-center mb-4">
          <div className="w-1 h-6 bg-blue-500 rounded mr-3"></div>
          <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wide">TRIP METRICS</h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Distance Card */}
          <div className="bg-white rounded-lg p-4 relative overflow-hidden">
            <div className="absolute top-2 right-2 opacity-10">
              <Route className="w-8 h-8 text-blue-500" />
            </div>
            <div className="flex items-center mb-2">
              <Route className="w-5 h-5 text-blue-500 mr-2" />
              <span className="text-sm font-medium text-gray-600">Distance</span>
            </div>
            <div className="text-2xl font-bold text-gray-800">
              {tripDetails?.distance ? `${tripDetails.distance.toFixed(1)} mi` : 'N/A'}
            </div>
          </div>

          {/* Duration Card */}
          <div className="bg-white rounded-lg p-4 relative overflow-hidden">
            <div className="absolute top-2 right-2 opacity-10">
              <Clock className="w-8 h-8 text-purple-500" />
            </div>
            <div className="flex items-center mb-2">
              <Clock className="w-5 h-5 text-purple-500 mr-2" />
              <span className="text-sm font-medium text-gray-600">Duration</span>
            </div>
            <div className="text-2xl font-bold text-gray-800">
              {tripDetails?.tripDuration ? `${tripDetails.tripDuration} min` : 'N/A'}
            </div>
          </div>

          {/* Avg Speed Card */}
          <div className="bg-white rounded-lg p-4 relative overflow-hidden">
            <div className="absolute top-2 right-2 opacity-10">
              <Gauge className="w-8 h-8 text-green-500" />
            </div>
            <div className="flex items-center mb-2">
              <Gauge className="w-5 h-5 text-green-500 mr-2" />
              <span className="text-sm font-medium text-gray-600">Avg Speed</span>
            </div>
            <div className="text-2xl font-bold text-gray-800">
              {tripDetails?.averageSpeed ? `${tripDetails.averageSpeed} mph` : 'N/A'}
            </div>
          </div>
        </div>
      </div>

      {/* Driving Behavior Section */}
      <div className="mb-6">
        <div className="flex items-center mb-4">
          <div className="w-1 h-6 bg-orange-500 rounded mr-3"></div>
          <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wide">DRIVING BEHAVIOR</h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Hard Brakes Card */}
          <div className="bg-white rounded-lg p-4 relative overflow-hidden">
            <div className="absolute top-2 right-2 opacity-10">
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>
            <div className="flex items-center mb-2">
              <AlertTriangle className="w-5 h-5 text-red-500 mr-2" />
              <span className="text-sm font-medium text-gray-600">Hard Brakes</span>
            </div>
            <div className="text-2xl font-bold text-gray-800">
              {tripDetails?.hardBrakingCount !== undefined ? `${tripDetails.hardBrakingCount}` : 'N/A'}
            </div>
          </div>

          {/* Hard Accels Card */}
          <div className="bg-white rounded-lg p-4 relative overflow-hidden">
            <div className="absolute top-2 right-2 opacity-10">
              <TrendingUp className="w-8 h-8 text-orange-500" />
            </div>
            <div className="flex items-center mb-2">
              <TrendingUp className="w-5 h-5 text-orange-500 mr-2" />
              <span className="text-sm font-medium text-gray-600">Hard Accels</span>
            </div>
            <div className="text-2xl font-bold text-gray-800">
              {tripDetails?.hardAccelerationCount !== undefined ? `${tripDetails.hardAccelerationCount}` : 'N/A'}
            </div>
          </div>
        </div>
      </div>

      {/* Efficiency Section */}
      <div className="mb-6">
        <div className="flex items-center mb-4">
          <div className="w-1 h-6 bg-green-500 rounded mr-3"></div>
          <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wide">EFFICIENCY</h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Fuel Used Card */}
          <div className="bg-white rounded-lg p-4 relative overflow-hidden">
            <div className="absolute top-2 right-2 opacity-10">
              <Fuel className="w-8 h-8 text-green-500" />
            </div>
            <div className="flex items-center mb-2">
              <Fuel className="w-5 h-5 text-green-500 mr-2" />
              <span className="text-sm font-medium text-gray-600">Fuel Used</span>
            </div>
            <div className="text-2xl font-bold text-gray-800">
              {tripDetails?.fuelConsumed ? `${tripDetails.fuelConsumed.toFixed(1)} gal` : 'N/A'}
            </div>
          </div>

          {/* MPG Estimate Card */}
          <div className="bg-white rounded-lg p-4 relative overflow-hidden">
            <div className="absolute top-2 right-2 opacity-10">
              <Activity className="w-8 h-8 text-purple-500" />
            </div>
            <div className="flex items-center mb-2">
              <Activity className="w-5 h-5 text-purple-500 mr-2" />
              <span className="text-sm font-medium text-gray-600">MPG Estimate</span>
            </div>
            <div className="text-2xl font-bold text-gray-800">
              {tripDetails?.milePerGallon ? `${tripDetails.milePerGallon.toFixed(1)} MPG` : 'N/A'}
            </div>
          </div>
        </div>
      </div>

      {/* Vehicle Status & Trip Snapshot Section */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Vehicle Status Card */}
        <div className="bg-white rounded-lg p-4">
          <div className="flex items-center mb-4">
            <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
            <h5 className="text-sm font-semibold text-gray-800">Vehicle Status</h5>
          </div>
          
          {/* Battery Voltage */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center">
                <Battery className="w-4 h-4 text-gray-600 mr-2" />
                <span className="text-sm text-gray-600">Battery Voltage</span>
              </div>
              <div className="flex items-center">
                <span className="text-sm text-gray-800 mr-2">{bouncieDetails?.batteryStatus || 'N/A'}</span>
                {bouncieDetails?.batteryStatus && bouncieDetails.batteryStatus !== 'N/A' && (
                  <span className={`text-xs px-2 py-1 rounded-full ${batteryStatus.badgeColor}`}>
                    {batteryStatus.label}
                  </span>
                )}
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              {bouncieDetails?.batteryStatus && bouncieDetails.batteryStatus !== 'N/A' ? (
                <div 
                  className={`h-2 rounded-full ${batteryStatus.color}`}
                  style={{ width: `${bouncieDetails.batteryStatus}%` }}
                ></div>
              ) : null}
            </div>
          </div>

          {/* Fuel Level */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center">
                <Fuel className="w-4 h-4 text-gray-600 mr-2" />
                <span className="text-sm text-gray-600">Fuel Level</span>
              </div>
              <div className="flex items-center">
                <span className="text-sm text-gray-800 mr-2">{bouncieDetails?.fuelLevel ? `${bouncieDetails.fuelLevel}%` : 'N/A'}</span>
                {bouncieDetails?.fuelLevel && (
                  <span className={`text-xs px-2 py-1 rounded-full ${fuelStatus.badgeColor}`}>
                    {fuelStatus.label}
                  </span>
                )}
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              {bouncieDetails?.fuelLevel ? (
                <div 
                  className={`h-2 rounded-full ${fuelStatus.color}`}
                  style={{ width: `${bouncieDetails.fuelLevel}%` }}
                ></div>
              ) : null}
            </div>
          </div>

          {/* Overall Status */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Overall Status</span>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
              <span className="text-sm text-gray-800">Normal</span>
            </div>
          </div>
        </div>

        {/* Trip Snapshot Card */}
        <div className="bg-white rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <RefreshCw className="w-5 h-5 text-blue-500 mr-2" />
              <h5 className="text-sm font-semibold text-gray-800">Trip Snapshot</h5>
            </div>
            <div className="flex items-center text-xs text-gray-500">
              <span>Updated: {lastUpdated}</span>
              <RefreshCw className="w-3 h-3 ml-1" />
            </div>
          </div>
          
          {/* Current Speed */}
          <div className="mb-4">
            <div className="flex items-center mb-2">
              <Circle className="w-3 h-3 text-blue-500 mr-2" />
              <span className="text-sm text-gray-600">Current Speed</span>
            </div>
            <div className="text-2xl font-bold text-gray-800">{bouncieDetails?.currentSpeed ? `${bouncieDetails.currentSpeed} mph` : 'N/A'}</div>
          </div>

          {/* Odometer */}
          <div className="mb-4">
            <div className="flex items-center mb-2">
              <Circle className="w-3 h-3 text-purple-500 mr-2" />
              <span className="text-sm text-gray-600">Odometer</span>
            </div>
            <div className="text-2xl font-bold text-gray-800">{bouncieDetails?.currentOdometer ? `${bouncieDetails.currentOdometer.toLocaleString()} mi` : 'N/A'}</div>
          </div>

          {/* Real-time data note */}
          <div className="flex items-center text-xs text-gray-500">
            <RefreshCw className="w-3 h-3 mr-1" />
            <span>Real-time data from Bouncie device</span>
          </div>
        </div>
      </div>

      {/* Last Known Location Section */}
      <div>
        <div className="bg-white rounded-lg p-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <MapPin className="w-5 h-5 text-red-500 mr-2" />
              <h5 className="text-sm font-semibold text-gray-800">Last Known Location</h5>
            </div>
            <button 
              className="flex items-center text-blue-600 hover:text-blue-800 text-sm cursor-pointer"
              onClick={() => {
                const coordinates = bouncieDetails?.lastKnownLocation?.currentLocation
                const address = bouncieDetails?.lastKnownLocation?.address
                
                let mapsUrl = ''
                
                if (coordinates) {
                  // Use coordinates if available
                  mapsUrl = `https://www.google.com/maps?q=${coordinates.lat},${coordinates.lon}`
                } else if (address) {
                  // Use address if coordinates not available
                  mapsUrl = `https://www.google.com/maps/search/${encodeURIComponent(address)}`
                } else {
                  // Fallback to general maps
                  mapsUrl = 'https://www.google.com/maps'
                }
                
                window.open(mapsUrl, '_blank', 'noopener,noreferrer')
              }}
            >
              <ExternalLink className="w-4 h-4 mr-1" />
              View on Maps
            </button>
          </div>

          {/* Location Information */}
          <div className="mb-4">
            <p className="text-base text-gray-800 mb-2">{bouncieDetails?.lastKnownLocation?.address || 'N/A'}</p>
            <div className="flex items-center text-sm text-gray-600">
              <Clock className="w-4 h-4 mr-2" />
              <span>Last updated: {lastUpdated}</span>
            </div>
          </div>

          {/* Map Preview Area */}
          <LazyTelematicsMap 
            address={bouncieDetails?.lastKnownLocation?.address}
            coordinates={bouncieDetails?.lastKnownLocation?.currentLocation ? {
              lat: bouncieDetails.lastKnownLocation.currentLocation.lat,
              lng: bouncieDetails.lastKnownLocation.currentLocation.lon
            } : undefined}
            className="h-64 md:h-80 relative"
          />
        </div>
      </div>
    </div>
  )
} 