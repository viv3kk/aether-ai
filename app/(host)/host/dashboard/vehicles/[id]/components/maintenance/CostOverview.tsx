'use client'

import React from 'react'
import { DollarSign, TrendingUp, TrendingDown, Calendar } from 'lucide-react'
import { MaintenanceTask } from './types'

interface CostOverviewProps {
  tasks: MaintenanceTask[]
}

export default function CostOverview({ tasks }: CostOverviewProps) {
  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth()
  
  // Calculate cost metrics
  const totalYearCost = tasks
    .filter(task => task.lastCompleted && task.lastCompleted.getFullYear() === currentYear)
    .reduce((sum, task) => sum + task.cost, 0)
  
  const totalMonthCost = tasks
    .filter(task => 
      task.lastCompleted && 
      task.lastCompleted.getFullYear() === currentYear && 
      task.lastCompleted.getMonth() === currentMonth
    )
    .reduce((sum, task) => sum + task.cost, 0)
  
  const upcomingCost = tasks
    .filter(task => task.status !== 'completed')
    .reduce((sum, task) => sum + task.cost, 0)
  
  const averageTaskCost = tasks.length > 0 ? tasks.reduce((sum, task) => sum + task.cost, 0) / tasks.length : 0

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Year to Date */}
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
                Year to Date
              </dt>
              <dd className="text-lg font-semibold text-gray-900">
                ${totalYearCost.toFixed(2)}
              </dd>
            </dl>
          </div>
        </div>
      </div>

      {/* This Month */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-green-600" />
            </div>
          </div>
          <div className="ml-3 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">
                This Month
              </dt>
              <dd className="text-lg font-semibold text-gray-900">
                ${totalMonthCost.toFixed(2)}
              </dd>
            </dl>
          </div>
        </div>
      </div>

      {/* Upcoming Costs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-amber-600" />
            </div>
          </div>
          <div className="ml-3 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">
                Upcoming Costs
              </dt>
              <dd className="text-lg font-semibold text-gray-900">
                ${upcomingCost.toFixed(2)}
              </dd>
            </dl>
          </div>
        </div>
      </div>

      {/* Average Task Cost */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <TrendingDown className="w-4 h-4 text-purple-600" />
            </div>
          </div>
          <div className="ml-3 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">
                Avg. Task Cost
              </dt>
              <dd className="text-lg font-semibold text-gray-900">
                ${averageTaskCost.toFixed(2)}
              </dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  )
} 