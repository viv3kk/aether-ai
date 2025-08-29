'use client'

import React, { useState } from 'react'
import { AlertTriangle, X, Clock, MapPin, Zap } from 'lucide-react'
import { TelematicsAlert } from './types'

interface TelematicsAlertsProps {
  vehicleId: string
}

export default function TelematicsAlerts({ vehicleId }: TelematicsAlertsProps) {
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([])

  // Mock alerts data - in real app this would come from the API
  const mockAlerts: TelematicsAlert[] = [
    {
      id: '1',
      type: 'warning',
      title: 'High Speed Detected',
      description: 'Vehicle exceeded 80 mph for 5+ minutes',
      severity: 'medium',
      timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
      isActive: true,
      vehicleId
    },
    {
      id: '2',
      type: 'error',
      title: 'Low Battery Warning',
      description: 'Battery voltage below 12V detected',
      severity: 'high',
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
      isActive: true,
      vehicleId
    },
    {
      id: '3',
      type: 'info',
      title: 'Maintenance Due',
      description: 'Oil change recommended in next 500 miles',
      severity: 'low',
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
      isActive: true,
      vehicleId
    }
  ]

  const activeAlerts = mockAlerts.filter(alert => 
    alert.isActive && !dismissedAlerts.includes(alert.id)
  )

  const dismissAlert = (alertId: string) => {
    setDismissedAlerts(prev => [...prev, alertId])
  }

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-amber-500" />
      case 'error':
        return <AlertTriangle className="h-5 w-5 text-red-500" />
      case 'info':
        return <Zap className="h-5 w-5 text-blue-500" />
      default:
        return <AlertTriangle className="h-5 w-5 text-gray-500" />
    }
  }

  const getAlertBgColor = (type: string) => {
    switch (type) {
      case 'warning':
        return 'bg-amber-50 border-amber-200'
      case 'error':
        return 'bg-red-50 border-red-200'
      case 'info':
        return 'bg-blue-50 border-blue-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  const getSeverityBadge = (severity: string) => {
    const baseClasses = "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
    switch (severity) {
      case 'high':
        return `${baseClasses} bg-red-100 text-red-800`
      case 'medium':
        return `${baseClasses} bg-amber-100 text-amber-800`
      case 'low':
        return `${baseClasses} bg-blue-100 text-blue-800`
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`
    }
  }

  const formatTimeAgo = (timestamp: Date) => {
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - timestamp.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return 'Just now'
    if (diffInHours === 1) return '1 hour ago'
    if (diffInHours < 24) return `${diffInHours} hours ago`
    
    const diffInDays = Math.floor(diffInHours / 24)
    if (diffInDays === 1) return '1 day ago'
    return `${diffInDays} days ago`
  }

  if (activeAlerts.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        <div className="text-center">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Zap className="w-6 h-6 text-green-600" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">All Clear</h3>
          <p className="text-gray-500">No active alerts at this time.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Alerts Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Active Alerts</h3>
        <span className="text-sm text-gray-500">
          {activeAlerts.length} alert{activeAlerts.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Alerts List */}
      <div className="space-y-4">
        {activeAlerts.map((alert) => (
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
                    <span className={getSeverityBadge(alert.severity)}>
                      {alert.severity}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{alert.description}</p>
                  
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <span className="flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      {formatTimeAgo(alert.timestamp)}
                    </span>
                    <span>•</span>
                    <span className="flex items-center">
                      <MapPin className="w-3 h-3 mr-1" />
                      Vehicle {vehicleId.slice(-4)}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <button className="inline-flex items-center px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-md hover:bg-blue-700 transition-colors">
                  View Details
                </button>
                <button 
                  onClick={() => dismissAlert(alert.id)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  aria-label="Dismiss alert"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Alert History */}
      {/* <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h4 className="text-sm font-medium text-gray-900 mb-4">Alert History</h4>
        <div className="space-y-3">
          {mockAlerts.map((alert) => (
            <div key={alert.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
              <div className="flex items-center space-x-3">
                {getAlertIcon(alert.type)}
                <div>
                  <p className="text-sm font-medium text-gray-900">{alert.title}</p>
                  <p className="text-xs text-gray-500">{formatTimeAgo(alert.timestamp)}</p>
                </div>
              </div>
              <span className={getSeverityBadge(alert.severity)}>
                {alert.severity}
              </span>
            </div>
          ))}
        </div>
      </div> */}
    </div>
  )
} 