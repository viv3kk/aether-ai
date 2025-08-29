'use client'

import React from 'react'
import Link from 'next/link'
import { 
  Calendar,  Edit, Eye, MapPin,  ChevronRight, Car
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export default function VehicleTable() {
  // Sample data - this would come from an API in a real application
  const vehicles = [
    {
      id: '1',
      name: '2021 Toyota Highlander',
      image: '/images/placeholders/vehicle-1.jpg', // Placeholder image
      status: 'Available',
      bookings: 10,
      earnings: 1200,
      location: 'San Francisco, CA',
      nextBooking: 'July 28th',
    },
    {
      id: '2',
      name: '2022 Honda Civic',
      image: '/images/placeholders/vehicle-2.jpg', // Placeholder image
      status: 'Booked',
      bookings: 8,
      earnings: 950,
      location: 'Oakland, CA',
      nextBooking: 'August 3rd',
    },
    {
      id: '3',
      name: '2020 Tesla Model 3',
      image: '/images/placeholders/vehicle-3.jpg', // Placeholder image
      status: 'Maintenance',
      bookings: 5,
      earnings: 780,
      location: 'San Jose, CA',
      nextBooking: 'August 10th',
    }
  ]

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Vehicle
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Bookings
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Earnings
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Location
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Next Booking
            </th>
            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {vehicles.map((vehicle) => (
            <tr key={vehicle.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <div className="h-10 w-10 flex-shrink-0 rounded-md overflow-hidden relative bg-gray-200">
                    {/* Conditionally render image or fallback */}
                    <div className="absolute inset-0 flex items-center justify-center text-gray-500">
                      <Car className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="ml-4">
                    <div className="text-sm font-medium text-gray-900">{vehicle.name}</div>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <Badge variant={
                  vehicle.status === 'Available' ? 'default' :
                  vehicle.status === 'Booked' ? 'secondary' : 'destructive'
                }>
                  {vehicle.status}
                </Badge>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900">{vehicle.bookings} bookings</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900">${vehicle.earnings}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900 flex items-center">
                  <MapPin className="h-3 w-3 mr-1 text-gray-400" />
                  {vehicle.location}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900 flex items-center">
                  <Calendar className="h-3 w-3 mr-1 text-gray-400" />
                  {vehicle.nextBooking}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div className="flex items-center justify-end space-x-2">
                  <Button size="icon" variant="ghost">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="ghost">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Link href={`/host/vehicles/${vehicle.id}`}>
                    <Button size="icon" variant="ghost">
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
} 