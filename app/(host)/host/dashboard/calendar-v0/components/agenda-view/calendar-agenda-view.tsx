import { useMemo } from 'react'
import { format } from 'date-fns'

import { useCalendar } from '../calendar-context'
import { AgendaDayGroup } from './agenda-day-group'
import { getAgendaBookings } from '../../utils/calendar-helpers'

import type { IBooking } from '../../types/calendar'

interface IProps {
  singleDayBookings: IBooking[]
  multiDayBookings: IBooking[]
}

export function CalendarAgendaView({ singleDayBookings, multiDayBookings }: IProps) {
  const { selectedDate } = useCalendar()

  const bookingsByDate = useMemo(() => {
    const allBookings = [...singleDayBookings, ...multiDayBookings]
    return getAgendaBookings(allBookings, selectedDate)
  }, [singleDayBookings, multiDayBookings, selectedDate])

  const sortedDates = Object.keys(bookingsByDate).sort()

  if (sortedDates.length === 0) {
    return (
      <div className="p-8 text-center">
        <div className="text-gray-500">
          <div className="text-lg font-medium mb-2">No bookings found</div>
          <div className="text-sm">No bookings for {format(selectedDate, 'MMMM yyyy')}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="space-y-6">
        {sortedDates.map(dateKey => {
          const dayBookings = bookingsByDate[dateKey]
          const date = new Date(dateKey)
          
          return (
            <AgendaDayGroup
              key={dateKey}
              date={date}
              bookings={dayBookings}
            />
          )
        })}
      </div>
    </div>
  )
} 