'use client'

import React, { useState } from 'react'
import { useParams } from 'next/navigation'
import { MaintenanceTaskType } from '@/lib/services/api/models/maintenance.models'
import MaintenanceSnapshot from './MaintenanceSnapshot'
import PredictiveAlerts from './PredictiveAlerts'
import TaskTable from './TaskTable'
import CostOverview from './CostOverview'
import { MaintenanceTask, Vehicle } from './types'

export default function MaintenanceDashboard() {
  const params = useParams()
  const vehicleId = params?.id as string
  // const { createMaintenance } = useVehicleMaintenance(vehicleId)
  
  const [selectedVehicle] = useState<Vehicle>({
    id: vehicleId,
    make: 'Toyota',
    model: 'Highlander',
    year: 2021,
    vin: 'NEW-PLT1',
    currentMileage: 28450,
    image: 'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=800'
  })

  const [tasks, setTasks] = useState<MaintenanceTask[]>([])

  const [viewMode, setViewMode] = useState<'upcoming' | 'completed' | 'all'>('upcoming')
  const [selectedTasks, setSelectedTasks] = useState<string[]>([])

  const updateTask = (taskId: string, updates: Partial<MaintenanceTask>) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, ...updates } : task
    ))
  }

  const handleBulkAction = (action: string) => {
    console.log(`Bulk action: ${action} on tasks:`, selectedTasks)
    // Implement bulk actions here
  }

  // const handleAddTask = (task: Omit<MaintenanceTask, 'id'>) => {
  //   // Convert MaintenanceTask to API format and create
  //   createMaintenance({
  //     taskType: mapTaskTypeToEnum(task.taskType),
  //     dueInMiles: task.dueInMiles || undefined,
  //     dueInDays: task.dueInDays || undefined,
  //     notes: task.notes,
  //     isRecurring: task.isRecurring,
  //     repeatEveryMiles: task.recurringInterval?.miles || undefined,
  //     repeatEveryDays: task.recurringInterval?.days || undefined
  //   })
  // }

  // Helper function to map user input to API enum
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const mapTaskTypeToEnum = (taskType: string): MaintenanceTaskType => {
    const taskTypeMap: Record<string, MaintenanceTaskType> = {
      'Oil Change': 'ESSENTIAL_TASK_OIL_CHANGE',
      'Tire Rotation': 'ESSENTIAL_TASK_TIRE_ROTATION',
      'Brake Check': 'ESSENTIAL_TASK_BRAKE_INSPECTION',
      'Brake Inspection': 'ESSENTIAL_TASK_BRAKE_INSPECTION',
      'Battery Replacement': 'ESSENTIAL_TASK_BATTERY_REPLACEMENT',
      'Air Filter': 'ESSENTIAL_TASK_AIR_FILTER_REPLACEMENT',
      'Spark Plugs': 'ESSENTIAL_TASK_SPARK_PLUG_REPLACEMENT'
    }
    return taskTypeMap[taskType] || 'OTHER_CHECK_ENGINE_LIGHT_DIAGNOSIS'
  }

  const filteredTasks = tasks.filter(task => {
    if (viewMode === 'upcoming') return task.status !== 'completed'
    if (viewMode === 'completed') return task.status === 'completed'
    return true
  })

  return (
    <div className="space-y-6">
      {/* Maintenance Snapshot */}
      <MaintenanceSnapshot vehicle={selectedVehicle} tasks={tasks} />
      
      {/* Predictive Alerts */}
      <PredictiveAlerts vehicle={selectedVehicle} />
      
      {/* Task Table */}
      <TaskTable 
        tasks={filteredTasks}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onUpdateTask={updateTask}
        selectedTasks={selectedTasks}
        onTaskSelection={setSelectedTasks}
        onBulkAction={handleBulkAction}
        vehicleId={vehicleId}
      />
      
      {/* Cost Overview */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Cost Overview</h3>
        <CostOverview tasks={tasks} />
      </div>
    </div>
  )
} 