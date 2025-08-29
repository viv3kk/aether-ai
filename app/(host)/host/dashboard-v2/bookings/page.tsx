import React from 'react'
import { 
  Calendar, Clock, User, Car, MapPin, 
  DollarSign, Eye, MessageSquare 
} from 'lucide-react'

// Sample booking data
const bookings = [
  {
    id: 1,
    bookingNumber: 'BK-2024-001',
    customer: {
      name: 'Alex Johnson',
      email: 'alex.johnson@email.com',
      phone: '+1 (555) 123-4567',
      avatar: '/placeholder-avatar.jpg'
    },
    vehicle: {
      name: '2021 Toyota Highlander',
      image: '/placeholder-car.jpg'
    },
    dates: {
      start: '2024-01-15',
      end: '2024-01-20',
      duration: 5
    },
    status: 'Confirmed',
    amount: 425,
    location: {
      pickup: 'San Francisco Airport',
      dropoff: 'San Francisco Airport'
    },
    createdAt: '2024-01-10'
  },
  {
    id: 2,
    bookingNumber: 'BK-2024-002',
    customer: {
      name: 'Sarah Chen',
      email: 'sarah.chen@email.com',
      phone: '+1 (555) 987-6543',
      avatar: '/placeholder-avatar.jpg'
    },
    vehicle: {
      name: '2022 Honda Civic',
      image: '/placeholder-car.jpg'
    },
    dates: {
      start: '2024-01-12',
      end: '2024-01-14',
      duration: 2
    },
    status: 'Active',
    amount: 130,
    location: {
      pickup: 'Downtown Oakland',
      dropoff: 'Downtown Oakland'
    },
    createdAt: '2024-01-08'
  },
  {
    id: 3,
    bookingNumber: 'BK-2024-003',
    customer: {
      name: 'Mike Rodriguez',
      email: 'mike.rodriguez@email.com',
      phone: '+1 (555) 456-7890',
      avatar: '/placeholder-avatar.jpg'
    },
    vehicle: {
      name: '2020 Tesla Model 3',
      image: '/placeholder-car.jpg'
    },
    dates: {
      start: '2024-01-08',
      end: '2024-01-10',
      duration: 2
    },
    status: 'Completed',
    amount: 190,
    location: {
      pickup: 'San Jose Tech Center',
      dropoff: 'San Jose Tech Center'
    },
    createdAt: '2024-01-05'
  }
]

function StatusBadge({ status }: { status: string }) {
  const getStatusStyles = (status: string) => {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return 'bg-blue-100 text-blue-800'
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'completed':
        return 'bg-gray-100 text-gray-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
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

function BookingCard({ booking }: { booking: typeof bookings[0] }) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{booking.bookingNumber}</h3>
          <p className="text-sm text-gray-500">Created {booking.createdAt}</p>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      {/* Customer Info */}
      <div className="flex items-center mb-4">
        <div className="h-10 w-10 bg-gray-200 rounded-full flex items-center justify-center mr-3">
          <User className="h-5 w-5 text-gray-500" />
        </div>
        <div>
          <p className="text-sm font-medium text-gray-900">{booking.customer.name}</p>
          <p className="text-xs text-gray-500">{booking.customer.email}</p>
        </div>
      </div>

      {/* Vehicle */}
      <div className="flex items-center mb-4">
        <div className="h-8 w-8 bg-gray-200 rounded-md flex items-center justify-center mr-3">
          <Car className="h-4 w-4 text-gray-500" />
        </div>
        <p className="text-sm text-gray-900">{booking.vehicle.name}</p>
      </div>

      {/* Dates */}
      <div className="flex items-center mb-4">
        <Calendar className="h-4 w-4 text-gray-400 mr-2" />
        <span className="text-sm text-gray-600">
          {booking.dates.start} - {booking.dates.end} ({booking.dates.duration} days)
        </span>
      </div>

      {/* Location */}
      <div className="flex items-center mb-4">
        <MapPin className="h-4 w-4 text-gray-400 mr-2" />
        <span className="text-sm text-gray-600">{booking.location.pickup}</span>
      </div>

      {/* Amount */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <DollarSign className="h-4 w-4 text-gray-400 mr-1" />
          <span className="text-lg font-semibold text-gray-900">${booking.amount}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex space-x-2">
        <button 
          className="flex-1 flex items-center justify-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          aria-label={`View booking ${booking.bookingNumber}`}
        >
          <Eye className="h-4 w-4 mr-1" />
          View Details
        </button>
        <button 
          className="flex items-center justify-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          aria-label={`Contact customer for booking ${booking.bookingNumber}`}
        >
          <MessageSquare className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

export default function BookingsPage() {
  const stats = [
    {
      title: 'Total Bookings',
      value: bookings.length.toString(),
      icon: Calendar,
      color: 'bg-blue-50 text-blue-600'
    },
    {
      title: 'Active Bookings',
      value: bookings.filter(b => b.status === 'Active').length.toString(),
      icon: Clock,
      color: 'bg-green-50 text-green-600'
    },
    {
      title: 'Total Revenue',
      value: `$${bookings.reduce((sum, b) => sum + b.amount, 0)}`,
      icon: DollarSign,
      color: 'bg-purple-50 text-purple-600'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bookings</h1>
          <p className="mt-1 text-sm text-gray-500">Manage your rental bookings and customer interactions</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center">
                <div className={`p-2 rounded-md ${stat.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Bookings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {bookings.map((booking) => (
          <BookingCard key={booking.id} booking={booking} />
        ))}
      </div>

      {/* Table View (Hidden on mobile, shown on larger screens) */}
      <div className="hidden lg:block bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Booking Details</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Booking
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Vehicle
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Dates
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="relative px-6 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {bookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{booking.bookingNumber}</div>
                      <div className="text-sm text-gray-500">Created {booking.createdAt}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-8 w-8 bg-gray-200 rounded-full flex items-center justify-center mr-3">
                        <User className="h-4 w-4 text-gray-500" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{booking.customer.name}</div>
                        <div className="text-sm text-gray-500">{booking.customer.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {booking.vehicle.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {booking.dates.start} - {booking.dates.end}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={booking.status} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${booking.amount}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button 
                        className="text-blue-600 hover:text-blue-900"
                        aria-label={`View booking ${booking.bookingNumber}`}
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button 
                        className="text-gray-600 hover:text-gray-900"
                        aria-label={`Contact customer for booking ${booking.bookingNumber}`}
                      >
                        <MessageSquare className="h-4 w-4" />
                      </button>
                    </div>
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