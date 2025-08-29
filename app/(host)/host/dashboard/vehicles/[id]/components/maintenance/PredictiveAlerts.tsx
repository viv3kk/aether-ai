'use client'

import React from 'react'
import { AlertTriangle, Info, Zap, X } from 'lucide-react'
import { Vehicle, PredictiveAlert } from './types'

interface PredictiveAlertsProps {
  vehicle: Vehicle
}

export default function PredictiveAlerts({ vehicle }: PredictiveAlertsProps) {
  // Mock predictive alerts data
  const alerts: PredictiveAlert[] = [
    {
      id: '1',
      type: 'warning',
      title: 'Brake Pads Wearing Thin',
      description: 'Based on driving patterns and current mileage, brake pads may need replacement soon.',
      confidence: 87,
      estimatedDueInMiles: 2500,
      estimatedDueInDays: 45,
      vehicle
    },
    {
      id: '2',
      type: 'info',
      title: 'Transmission Service Due',
      description: 'Vehicle has reached optimal interval for transmission fluid change.',
      confidence: 94,
      estimatedDueInMiles: 1200,
      estimatedDueInDays: 21,
      vehicle
    }
  ]

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-amber-500" />
      case 'info':
        return <Info className="h-5 w-5 text-blue-500" />
      default:
        return <Info className="h-5 w-5 text-gray-500" />
    }
  }

  const getAlertBgColor = (type: string) => {
    switch (type) {
      case 'warning':
        return 'bg-amber-50 border-amber-200'
      case 'info':
        return 'bg-blue-50 border-blue-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  if (alerts.length === 0) {
    return null
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-6">
        <div className="flex items-center mb-4">
          <Zap className="h-5 w-5 text-purple-500 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900">Predictive Maintenance Alerts</h3>
        </div>

        <div className="space-y-4">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`rounded-lg border p-4 ${getAlertBgColor(alert.type)}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3">
                  {getAlertIcon(alert.type)}
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="text-sm font-medium text-gray-900">{alert.title}</h4>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {alert.confidence}% confidence
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{alert.description}</p>
                    
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span>Est. due in {alert.estimatedDueInDays} days</span>
                      <span>•</span>
                      <span>{alert.estimatedDueInMiles.toLocaleString()} miles</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button className="inline-flex items-center px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-md hover:bg-blue-700">
                    Schedule Service
                  </button>
                  <button 
                    className="text-gray-400 hover:text-gray-600"
                    aria-label="Dismiss alert"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center text-sm text-gray-600">
            <Info className="h-4 w-4 mr-2 text-gray-400" />
            <span>
              Predictive alerts are generated using AI analysis of your vehicle's telematics data, 
              driving patterns, and maintenance history.
            </span>
          </div>
        </div>
      </div>
    </div>
  )
} 