import { format, parseISO } from 'date-fns'
import { AgendaBookingCard } from './agenda-booking-card'
import { useCalendar } from '../calendar-context'

import type { IBooking } from '../../types/calendar'

interface IProps {
  date: Date
  bookings: IBooking[]
}

export function AgendaDayGroup({ date, bookings }: IProps) {
  const { isHydrated } = useCalendar()
  const isToday = isHydrated && new Date().toDateString() === date.toDateString()
  
  const sortedBookings = bookings.sort((a, b) => 
    parseISO(a.startDate).getTime() - parseISO(b.startDate).getTime()
  )

  return (
    <div className="border-l-4 border-gray-200 pl-6">
      {/* Date header */}
      <div className="mb-4">
        <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
          isToday 
            ? 'bg-blue-100 text-blue-800' 
            : 'bg-gray-100 text-gray-800'
        }`}>
          <span className="mr-2">
            {format(date, 'EEE')}
          </span>
          <span className="font-bold">
            {format(date, 'MMM d, yyyy')}
          </span>
          {isToday && (
            <span className="ml-2 text-xs">Today</span>
          )}
        </div>
      </div>

      {/* Bookings list */}
      <div className="space-y-3">
        {sortedBookings.map(booking => (
          <AgendaBookingCard 
            key={booking.id} 
            booking={booking} 
          />
        ))}
      </div>
    </div>
  )
} 