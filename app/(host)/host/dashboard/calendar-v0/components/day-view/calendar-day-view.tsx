import { useMemo } from 'react'
import { format } from 'date-fns'

import { useCalendar } from '../calendar-context'
import { CalendarTimeline } from '../week-view/calendar-timeline'
import { WeekDayColumn } from '../week-view/week-day-column'
import { getVisibleHours, groupBookings } from '../../utils/calendar-helpers'

import type { IBooking } from '../../types/calendar'

interface IProps {
  singleDayBookings: IBooking[]
  multiDayBookings: IBooking[]
}

export function CalendarDayView({ singleDayBookings, multiDayBookings }: IProps) {
  const { selectedDate, visibleHours, isHydrated } = useCalendar()

  const { hours, earliestBookingHour, latestBookingHour } = useMemo(
    () => getVisibleHours(visibleHours, singleDayBookings),
    [visibleHours, singleDayBookings]
  )

  const dayBookings = useMemo(() => {
    return [...singleDayBookings, ...multiDayBookings].filter(booking => {
      const bookingStart = new Date(booking.startDate)
      const bookingEnd = new Date(booking.endDate)
      const dayStart = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 0, 0, 0)
      const dayEnd = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 23, 59, 59)
      
      return bookingStart <= dayEnd && bookingEnd >= dayStart
    })
  }, [singleDayBookings, multiDayBookings, selectedDate])

  const groupedBookings = useMemo(() => groupBookings(dayBookings), [dayBookings])

  const isToday = isHydrated && new Date().toDateString() === selectedDate.toDateString()

  return (
    <div className="flex h-full min-h-[600px]">
      {/* Time column */}
      <div className="w-20 border-r border-gray-200">
        <div className="h-20 border-b border-gray-200 flex items-center justify-center">
          <div className="text-center">
            <div className="text-xs font-medium text-gray-500 uppercase">
              {format(selectedDate, 'EEE')}
            </div>
            <div className={`text-2xl font-bold mt-1 ${
              isToday
                ? 'text-blue-600' 
                : 'text-gray-900'
            }`}>
              {format(selectedDate, 'd')}
            </div>
            <div className="text-sm text-gray-500">
              {format(selectedDate, 'MMM')}
            </div>
          </div>
        </div>
        <CalendarTimeline 
          firstVisibleHour={earliestBookingHour} 
          lastVisibleHour={latestBookingHour} 
        />
      </div>

      {/* Day content */}
      <div className="flex-1">
        <div className="h-20 border-b border-gray-200 bg-gray-50" />
        <WeekDayColumn
          day={selectedDate}
          bookingGroups={groupedBookings}
          hours={hours}
          earliestHour={earliestBookingHour}
          latestHour={latestBookingHour}
        />
      </div>
    </div>
  )
} 