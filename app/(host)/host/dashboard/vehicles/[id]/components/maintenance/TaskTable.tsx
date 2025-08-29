'use client'

import React, { useState } from 'react'
import { 
  ChevronDown,
  CheckSquare,
  Square,
  MoreHorizontal,
  AlertTriangle,
  Clock,
  CheckCircle,
  Calendar
} from 'lucide-react'
import { MaintenanceTask } from './types'
import AddMaintenanceTaskModal from './AddMaintenanceTaskModal'

interface TaskTableProps {
  tasks: MaintenanceTask[]
  viewMode: 'upcoming' | 'completed' | 'all'
  onViewModeChange: (mode: 'upcoming' | 'completed' | 'all') => void
  onUpdateTask: (taskId: string, updates: Partial<MaintenanceTask>) => void
  selectedTasks: string[]
  onTaskSelection: (tasks: string[]) => void
  onBulkAction: (action: string) => void
  vehicleId: string
}

export default function TaskTable({
  tasks,
  viewMode,
  onViewModeChange,
  selectedTasks,
  onTaskSelection,
  onBulkAction,
  vehicleId
}: TaskTableProps) {
  const [sortBy, setSortBy] = useState<'status' | 'dueDate' | 'cost'>('status')

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'overdue':
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      case 'due-soon':
        return <Clock className="h-4 w-4 text-yellow-500" />
      case 'scheduled':
        return <Calendar className="h-4 w-4 text-blue-500" />
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      default:
        return <Clock className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    const baseClasses = "inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
    switch (status) {
      case 'overdue':
        return `${baseClasses} bg-red-100 text-red-800`
      case 'due-soon':
        return `${baseClasses} bg-yellow-100 text-yellow-800`
      case 'scheduled':
        return `${baseClasses} bg-blue-100 text-blue-800`
      case 'completed':
        return `${baseClasses} bg-green-100 text-green-800`
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`
    }
  }

  const toggleTaskSelection = (taskId: string) => {
    if (selectedTasks.includes(taskId)) {
      onTaskSelection(selectedTasks.filter(id => id !== taskId))
    } else {
      onTaskSelection([...selectedTasks, taskId])
    }
  }

  const toggleSelectAll = () => {
    if (selectedTasks.length === tasks.length) {
      onTaskSelection([])
    } else {
      onTaskSelection(tasks.map(task => task.id))
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Maintenance Tasks</h3>
          <AddMaintenanceTaskModal vehicleId={vehicleId} />
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {/* View Mode Tabs */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              {['upcoming', 'completed', 'all'].map((mode) => (
                <button
                  key={mode}
                  onClick={() => onViewModeChange(mode as 'upcoming' | 'completed' | 'all')}
                  className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                    viewMode === mode
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </button>
              ))}
            </div>

            {/* Sort Dropdown */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'status' | 'dueDate' | 'cost')}
                aria-label="Sort maintenance tasks"
                className="appearance-none bg-white border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="status">Sort by Status</option>
                <option value="dueDate">Sort by Due Date</option>
                <option value="cost">Sort by Cost</option>
              </select>
              <ChevronDown className="absolute right-2 top-2 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Bulk Actions */}
          {selectedTasks.length > 0 && (
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">{selectedTasks.length} selected</span>
              <button
                onClick={() => onBulkAction('complete')}
                className="px-3 py-1.5 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700"
              >
                Mark Complete
              </button>
              <button
                onClick={() => onBulkAction('delete')}
                className="px-3 py-1.5 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="w-12 px-6 py-3 text-left">
                <button onClick={toggleSelectAll}>
                  {selectedTasks.length === tasks.length ? (
                    <CheckSquare className="h-4 w-4 text-blue-600" />
                  ) : (
                    <Square className="h-4 w-4 text-gray-400" />
                  )}
                </button>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Service Task
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Due In
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Service Location
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Cost
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {tasks.map((task) => (
              <tr key={task.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <button onClick={() => toggleTaskSelection(task.id)}>
                    {selectedTasks.includes(task.id) ? (
                      <CheckSquare className="h-4 w-4 text-blue-600" />
                    ) : (
                      <Square className="h-4 w-4 text-gray-400" />
                    )}
                  </button>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center">
                    {getStatusIcon(task.status)}
                    <div className="ml-3">
                      <div className="text-sm font-medium text-gray-900">{task.taskType}</div>
                      {task.notes && (
                        <div className="text-sm text-gray-500">{task.notes}</div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {task.dueInDays ? `${task.dueInDays} days` : ''}
                  {task.dueInDays && task.dueInMiles ? ' / ' : ''}
                  {task.dueInMiles ? `${task.dueInMiles.toLocaleString()} mi` : ''}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {task.serviceLocation}
                </td>
                <td className="px-6 py-4">
                  <span className={getStatusBadge(task.status)}>
                    {task.status.replace('-', ' ')}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  ${task.cost.toFixed(2)}
                </td>
                <td className="px-6 py-4">
                  <button 
                    className="text-gray-400 hover:text-gray-600"
                    aria-label="More options"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {tasks.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">🔧</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No maintenance tasks</h3>
            <p className="text-gray-500 mb-4">Get started by adding your first maintenance task.</p>
            <AddMaintenanceTaskModal vehicleId={vehicleId} />
          </div>
        )}
      </div>
    </div>
  )
} 