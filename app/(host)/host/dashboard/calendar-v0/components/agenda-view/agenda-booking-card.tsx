import { format, parseISO } from 'date-fns'
import { Clock, Car, User, DollarSign } from 'lucide-react'
import { cn } from '@/lib/utils'

import { getBookingBadgeClass } from '../../utils/calendar-helpers'

import type { IBooking } from '../../types/calendar'

interface IProps {
  booking: IBooking
}

export function AgendaBookingCard({ booking }: IProps) {
  const startDate = parseISO(booking.startDate)
  const endDate = parseISO(booking.endDate)
  
  const badgeClass = getBookingBadgeClass(booking)

  return (
    <div className={cn(
      "p-4 rounded-lg border border-l-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer",
      badgeClass
    )}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* Booking title and status */}
          <div className="flex items-center gap-2 mb-2">
            <h3 className="font-semibold text-gray-900">{booking.title}</h3>
            <span className={cn(
              "px-2 py-1 text-xs font-medium rounded-full",
              booking.status === 'pending' && "bg-yellow-100 text-yellow-800",
              booking.status === 'confirmed' && "bg-green-100 text-green-800",
              booking.status === 'cancelled' && "bg-gray-100 text-gray-800",
              booking.status === 'completed' && "bg-blue-100 text-blue-800"
            )}>
              {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
            </span>
          </div>

          {/* Time */}
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
            <Clock className="h-4 w-4" />
            <span>
              {format(startDate, 'h:mm a')} - {format(endDate, 'h:mm a')}
            </span>
          </div>

          {/* Vehicle */}
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
            <Car className="h-4 w-4" />
            <span>
              {booking.vehicle.make} {booking.vehicle.model} ({booking.vehicle.licensePlate})
            </span>
          </div>

          {/* Renter (for bookings) */}
          {booking.eventType === 'booking' && booking.renterName && (
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
              <User className="h-4 w-4" />
              <span>{booking.renterName}</span>
              {booking.renterEmail && (
                <span className="text-gray-500">({booking.renterEmail})</span>
              )}
            </div>
          )}

          {/* Amount (for bookings) */}
          {booking.eventType === 'booking' && booking.amount > 0 && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <DollarSign className="h-4 w-4" />
              <span className="font-medium">${booking.amount}</span>
            </div>
          )}

          {/* Description */}
          {booking.description && (
            <p className="text-sm text-gray-600 mt-2">{booking.description}</p>
          )}
        </div>

        {/* Event type indicator */}
        <div className={cn(
          "px-2 py-1 text-xs font-medium rounded ml-4",
          booking.eventType === 'booking' && "bg-blue-100 text-blue-800",
          booking.eventType === 'maintenance' && "bg-purple-100 text-purple-800",
          booking.eventType === 'blocked' && "bg-red-100 text-red-800"
        )}>
          {booking.eventType.charAt(0).toUpperCase() + booking.eventType.slice(1)}
        </div>
      </div>
    </div>
  )
} 