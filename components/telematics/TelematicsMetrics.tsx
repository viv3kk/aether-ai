'use client'

import React from 'react'
import { 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Gauge,
  Zap,
  Fuel,
  Battery,
  Thermometer,
  MapPin,
  Clock
} from 'lucide-react'
import { VehicleOverviewTelematicsData } from '@/lib/services/api/models/telematics.models'
import { TelematicsMetric } from './types'

interface TelematicsMetricsProps {
  telematicsInfo?: VehicleOverviewTelematicsData
  telematicsOverview?: VehicleOverviewTelematicsData
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default function TelematicsMetrics({ telematicsInfo, telematicsOverview }: TelematicsMetricsProps) {
  // Mock metrics data - in real app this would come from the API
  const mockMetrics: TelematicsMetric[] = [
    {
      name: 'Average Speed',
      value: 45,
      unit: 'mph',
      trend: 'up',
      status: 'good',
      icon: 'Speed'
    },
    {
      name: 'Fuel Efficiency',
      value: 28.5,
      unit: 'mpg',
      trend: 'down',
      status: 'warning',
      icon: 'Fuel'
    },
    {
      name: 'Battery Voltage',
      value: 12.6,
      unit: 'V',
      trend: 'stable',
      status: 'good',
      icon: 'Battery'
    },
    {
      name: 'Engine Temperature',
      value: 195,
      unit: '°F',
      trend: 'stable',
      status: 'good',
      icon: 'Thermometer'
    },
    {
      name: 'Oil Life',
      value: 65,
      unit: '%',
      trend: 'down',
      status: 'warning',
      icon: 'Gauge'
    },
    {
      name: 'Distance Today',
      value: 127,
      unit: 'miles',
      trend: 'up',
      status: 'good',
      icon: 'MapPin'
    }
  ]

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-green-500" />
      case 'down':
        return <TrendingDown className="w-4 h-4 text-red-500" />
      case 'stable':
        return <Minus className="w-4 h-4 text-gray-500" />
      default:
        return <Minus className="w-4 h-4 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good':
        return 'text-green-600'
      case 'warning':
        return 'text-yellow-600'
      case 'critical':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  const getMetricIcon = (iconName: string) => {
    switch (iconName) {
      case 'Speed':
        return <Zap className="w-5 h-5" />
      case 'Fuel':
        return <Fuel className="w-5 h-5" />
      case 'Battery':
        return <Battery className="w-5 h-5" />
      case 'Thermometer':
        return <Thermometer className="w-5 h-5" />
      case 'Gauge':
        return <Gauge className="w-5 h-5" />
      case 'MapPin':
        return <MapPin className="w-5 h-5" />
      default:
        return <Clock className="w-5 h-5" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Metrics Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Detailed Metrics</h3>
        <div className="flex items-center space-x-4 text-sm text-gray-500">
          <span>Last updated: {new Date().toLocaleTimeString()}</span>
          <div className="w-2 h-2 bg-green-400 rounded-full" />
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mockMetrics.map((metric, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                  {getMetricIcon(metric.icon)}
                </div>
                <h4 className="text-sm font-medium text-gray-900">{metric.name}</h4>
              </div>
              {getTrendIcon(metric.trend)}
            </div>
            
            <div className="space-y-2">
              <div className="flex items-baseline space-x-1">
                <span className={`text-2xl font-bold ${getStatusColor(metric.status)}`}>
                  {typeof metric.value === 'number' && metric.value % 1 === 0 
                    ? metric.value 
                    : (metric.value as number).toFixed(1)
                  }
                </span>
                <span className="text-sm text-gray-500">{metric.unit}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className={`text-xs font-medium ${getStatusColor(metric.status)}`}>
                  {metric.status.charAt(0).toUpperCase() + metric.status.slice(1)}
                </span>
                <span className="text-xs text-gray-500">
                  {metric.trend === 'up' && '+2.3%'}
                  {metric.trend === 'down' && '-1.8%'}
                  {metric.trend === 'stable' && '0.0%'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Performance Summary */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h4 className="text-sm font-medium text-gray-900 mb-4">Performance Summary</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Driving Score */}
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-xl font-bold text-blue-600">85</span>
            </div>
            <h5 className="text-sm font-medium text-gray-900">Driving Score</h5>
            <p className="text-xs text-gray-500">Based on speed, acceleration, and braking</p>
          </div>

          {/* Fuel Efficiency */}
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-xl font-bold text-green-600">B+</span>
            </div>
            <h5 className="text-sm font-medium text-gray-900">Fuel Efficiency</h5>
            <p className="text-xs text-gray-500">28.5 mpg average this week</p>
          </div>

          {/* Safety Score */}
          <div className="text-center">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-xl font-bold text-purple-600">92</span>
            </div>
            <h5 className="text-sm font-medium text-gray-900">Safety Score</h5>
            <p className="text-xs text-gray-500">No incidents detected</p>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h4 className="text-sm font-medium text-gray-900 mb-4">Recent Activity</h4>
        
        <div className="space-y-3">
          {[
            { time: '2:30 PM', event: 'Trip completed', details: '15.2 miles, 28.5 mpg' },
            { time: '1:45 PM', event: 'Speed alert', details: 'Exceeded 75 mph for 3 minutes' },
            { time: '12:15 PM', event: 'Trip started', details: 'From San Francisco to Oakland' },
            { time: '10:30 AM', event: 'Maintenance alert', details: 'Oil change due in 500 miles' }
          ].map((activity, index) => (
            <div key={index} className="flex items-center space-x-3 py-2 border-b border-gray-100 last:border-b-0">
              <div className="w-2 h-2 bg-blue-500 rounded-full" />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-900">{activity.event}</span>
                  <span className="text-xs text-gray-500">{activity.time}</span>
                </div>
                <p className="text-xs text-gray-500">{activity.details}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
} 