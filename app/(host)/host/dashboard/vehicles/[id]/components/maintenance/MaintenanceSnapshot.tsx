'use client'

import React, { useState } from 'react'
import { 
  Calendar, 
  DollarSign, 
  MapPin, 
  CheckCircle, 
  AlertTriangle, 
  RotateCcw, 
  Download, 
  Gauge, 
  Clock, 
  Edit, 
  ChevronUp, 
  ChevronDown 
} from 'lucide-react'
import { Vehicle, MaintenanceTask } from './types'

interface MaintenanceSnapshotProps {
  vehicle: Vehicle
  tasks: MaintenanceTask[]
}

export default function MaintenanceSnapshot({ vehicle, tasks }: MaintenanceSnapshotProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)

  // Calculate snapshot data
  const completedTasks = tasks.filter(task => task.status === 'completed').length
  const overdueTasks = tasks.filter(task => task.status === 'overdue').length
  const recurringTasks = tasks.filter(task => task.isRecurring).length
  
  // Calculate days since last service
  const lastServiceDate = tasks
    .filter(task => task.lastCompleted)
    .sort((a, b) => (b.lastCompleted?.getTime() || 0) - (a.lastCompleted?.getTime() || 0))[0]?.lastCompleted
  
  const daysSinceLastService = lastServiceDate 
    ? Math.floor((new Date().getTime() - lastServiceDate.getTime()) / (1000 * 60 * 60 * 24))
    : 451

  // Calculate YTD spend
  const currentYear = new Date().getFullYear()
  const ytdSpend = tasks
    .filter(task => task.lastCompleted && task.lastCompleted.getFullYear() === currentYear)
    .reduce((sum, task) => sum + task.cost, 0)

  // Get last service location
  const lastServiceLocation = tasks
    .filter(task => task.lastCompleted)
    .sort((a, b) => (b.lastCompleted?.getTime() || 0) - (a.lastCompleted?.getTime() || 0))[0]?.serviceLocation || 'Jiffy Lube'

  const handleExportLog = () => {
    // Create CSV content
    const headers = ['Date', 'Task Type', 'Service Location', 'Cost', 'Status', 'Notes']
    const csvContent = [
      headers.join(','),
      ...tasks.map(task => [
        task.lastCompleted?.toLocaleDateString() || 'Not completed',
        task.taskType,
        task.serviceLocation,
        task.cost.toFixed(2),
        task.status,
        task.notes || ''
      ].join(','))
    ].join('\n')

    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${vehicle.year}_${vehicle.make}_${vehicle.model}_maintenance_log.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const handleScheduleService = () => {
    console.log('Schedule service clicked')
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      {/* Header with Collapse Toggle */}
      <div className="flex items-center justify-between p-6 pb-4">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="flex items-center space-x-2 text-lg font-semibold text-gray-900 hover:text-gray-700 transition-colors"
        >
          <span>Maintenance Snapshot</span>
          {isCollapsed ? (
            <ChevronDown className="w-5 h-5 text-gray-500" />
          ) : (
            <ChevronUp className="w-5 h-5 text-gray-500" />
          )}
        </button>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="text-sm text-gray-600 hover:text-gray-800 transition-colors px-2 py-1 rounded hover:bg-gray-50"
          >
            {isCollapsed ? 'Show Snapshot' : 'Hide Snapshot'}
          </button>
          <button
            onClick={handleScheduleService}
            className="inline-flex items-center px-3 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
          >
            <Calendar className="w-4 h-4 mr-1" />
            Schedule Service
          </button>
          <button
            onClick={handleExportLog}
            className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-50 transition-colors"
          >
            <Download className="w-4 h-4 mr-1" />
            Export Log
          </button>
        </div>
      </div>

      {/* Collapsible Content */}
      {!isCollapsed && (
        <div className="px-6 pb-6">
          {/* 4-Column Snapshot Metrics */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="bg-blue-50 rounded-lg p-4 text-center border border-blue-200">
              <div className="flex items-center justify-center mb-2">
                <Gauge className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-xl font-bold text-blue-900">{vehicle.currentMileage.toLocaleString()}</div>
              <div className="text-xs text-blue-600 font-medium">Current Mileage</div>
            </div>
            
            <div className="bg-emerald-50 rounded-lg p-4 text-center border border-emerald-200">
              <div className="flex items-center justify-center mb-2">
                <Clock className="w-5 h-5 text-emerald-600" />
              </div>
              <div className="text-xl font-bold text-emerald-900">{daysSinceLastService}</div>
              <div className="text-xs text-emerald-600 font-medium">Days Since Service</div>
            </div>
            
            <div className="bg-purple-50 rounded-lg p-4 text-center border border-purple-200">
              <div className="flex items-center justify-center mb-2">
                <DollarSign className="w-5 h-5 text-purple-600" />
              </div>
              <div className="text-xl font-bold text-purple-900">${ytdSpend.toFixed(0)}</div>
              <div className="text-xs text-purple-600 font-medium">Year-to-Date Spend</div>
            </div>
            
            <div className="bg-amber-50 rounded-lg p-4 text-center border border-amber-200">
              <div className="flex items-center justify-center mb-2">
                <MapPin className="w-5 h-5 text-amber-600" />
              </div>
              <div className="text-lg font-bold text-amber-900 truncate">{lastServiceLocation}</div>
              <div className="text-xs text-amber-600 font-medium">Last Maintenance Shop</div>
            </div>
          </div>

          {/* Maintenance Summary */}
          <div className="border-t border-gray-200 pt-4 mb-4">
            <h4 className="text-sm font-medium text-gray-700 mb-4">Maintenance Summary</h4>
            
            <div className="grid grid-cols-3 gap-4">
              <button className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg border border-emerald-200 hover:bg-emerald-100 transition-colors">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span className="text-sm font-medium text-emerald-800">Completed</span>
                </div>
                <span className="text-lg font-bold text-emerald-900">{completedTasks}</span>
              </button>
              
              <button className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200 hover:bg-red-100 transition-colors">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                  <span className="text-sm font-medium text-red-800">Overdue</span>
                </div>
                <span className="text-lg font-bold text-red-900">{overdueTasks}</span>
              </button>
              
              <button className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors">
                <div className="flex items-center space-x-2">
                  <RotateCcw className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-800">Recurring</span>
                </div>
                <span className="text-lg font-bold text-blue-900">{recurringTasks}</span>
              </button>
            </div>
          </div>

          {/* Recurring Schedule Card */}
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium text-blue-800">Recurring Schedule</h4>
              <button className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center">
                <Edit className="w-3 h-3 mr-1" />
                Edit Schedule
              </button>
            </div>
            <div className="space-y-2">
              {tasks.filter(task => task.isRecurring).map((task, index) => (
                <div key={index} className="flex items-center justify-between bg-white rounded px-3 py-2 border border-blue-200">
                  <div className="flex items-center space-x-2">
                    <RotateCcw className="w-3 h-3 text-blue-500" />
                    <span className="text-sm font-medium text-blue-800">{task.taskType}</span>
                  </div>
                  <span className="text-xs text-blue-600 font-medium">
                    every {task.recurringInterval?.miles}mi / {task.recurringInterval?.days}d
                  </span>
                </div>
              ))}
              {recurringTasks === 0 && (
                <div className="text-center py-3">
                  <p className="text-sm text-blue-600">No recurring tasks set up</p>
                  <button className="text-xs text-blue-700 hover:text-blue-900 font-medium mt-1">
                    + Add Recurring Task
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
} 