'use client'

import React from 'react'
import { 
  Calendar, DollarSign, Car, Settings, 
  TrendingUp, Users, Clock, AlertTriangle
} from 'lucide-react'

// Sample data
const stats = [
  {
    title: 'Active Bookings',
    value: '12',
    change: '+2 from yesterday',
    icon: Calendar,
    color: 'bg-blue-50 text-blue-600',
    bgColor: 'bg-blue-500'
  },
  {
    title: 'Total Earnings',
    value: '$2,450',
    change: '+12% from last month',
    icon: DollarSign,
    color: 'bg-green-50 text-green-600',
    bgColor: 'bg-green-500'
  },
  {
    title: 'Vehicle Utilization',
    value: '68%',
    change: '+5% from last week',
    icon: Car,
    color: 'bg-purple-50 text-purple-600',
    bgColor: 'bg-purple-500'
  },
  {
    title: 'Maintenance Due',
    value: '2',
    change: 'Vehicles need service',
    icon: Settings,
    color: 'bg-orange-50 text-orange-600',
    bgColor: 'bg-orange-500'
  }
]

const recentActivity = [
  {
    id: 1,
    type: 'booking',
    title: 'New booking confirmed',
    description: 'Toyota Highlander booked by Alex Johnson',
    time: '2 hours ago',
    icon: Calendar,
    color: 'bg-blue-100 text-blue-600'
  },
  {
    id: 2,
    type: 'payment',
    title: 'Payment received',
    description: '$250.00 for Honda Civic rental',
    time: 'Yesterday',
    icon: DollarSign,
    color: 'bg-green-100 text-green-600'
  },
  {
    id: 3,
    type: 'maintenance',
    title: 'Maintenance reminder',
    description: 'Oil change needed for Toyota Highlander',
    time: '2 days ago',
    icon: AlertTriangle,
    color: 'bg-orange-100 text-orange-600'
  }
]

const vehicles = [
  {
    id: 1,
    name: '2021 Toyota Highlander',
    status: 'Available',
    location: 'San Francisco, CA',
    earnings: '$1,200',
    bookings: 10
  },
  {
    id: 2,
    name: '2022 Honda Civic',
    status: 'Booked',
    location: 'Oakland, CA',
    earnings: '$950',
    bookings: 8
  },
  {
    id: 3,
    name: '2020 Tesla Model 3',
    status: 'Maintenance',
    location: 'San Jose, CA',
    earnings: '$780',
    bookings: 5
  }
]

function StatusBadge({ status }: { status: string }) {
  const getStatusStyles = (status: string) => {
    switch (status.toLowerCase()) {
      case 'available':
        return 'bg-green-100 text-green-800'
      case 'booked':
        return 'bg-blue-100 text-blue-800'
      case 'maintenance':
        return 'bg-orange-100 text-orange-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusStyles(status)}`}>
      {status}
    </span>
  )
}

export default function OverviewPage() {
  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center">
                <div className={`p-2 rounded-md ${stat.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{stat.change}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {recentActivity.map((activity) => {
                  const Icon = activity.icon
                  return (
                    <div key={activity.id} className="flex items-start space-x-3">
                      <div className={`p-2 rounded-full ${activity.color}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                        <p className="text-sm text-gray-500">{activity.description}</p>
                        <p className="text-xs text-gray-400 mt-1">{activity.time}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-6">
          {/* Performance Summary */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Performance</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">This Month</span>
                <span className="text-sm font-medium text-gray-900">$2,450</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Last Month</span>
                <span className="text-sm font-medium text-gray-900">$2,180</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Growth</span>
                <span className="text-sm font-medium text-green-600 flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +12%
                </span>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Stats</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Users className="h-4 w-4 text-gray-400 mr-2" />
                  <span className="text-sm text-gray-600">Total Customers</span>
                </div>
                <span className="text-sm font-medium text-gray-900">47</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Clock className="h-4 w-4 text-gray-400 mr-2" />
                  <span className="text-sm text-gray-600">Avg Trip Duration</span>
                </div>
                <span className="text-sm font-medium text-gray-900">3.2 days</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Car className="h-4 w-4 text-gray-400 mr-2" />
                  <span className="text-sm text-gray-600">Fleet Size</span>
                </div>
                <span className="text-sm font-medium text-gray-900">3 vehicles</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Vehicles Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Your Vehicles</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Vehicle
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Earnings
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bookings
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {vehicles.map((vehicle) => (
                <tr key={vehicle.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-8 w-8 bg-gray-200 rounded-md flex items-center justify-center mr-3">
                        <Car className="h-4 w-4 text-gray-500" />
                      </div>
                      <div className="text-sm font-medium text-gray-900">{vehicle.name}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={vehicle.status} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {vehicle.location}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {vehicle.earnings}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {vehicle.bookings} trips
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
} 