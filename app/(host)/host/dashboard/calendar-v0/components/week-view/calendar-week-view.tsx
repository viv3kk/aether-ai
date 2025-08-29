import { useMemo } from 'react'
import { format } from 'date-fns'

import { useCalendar } from '../calendar-context'
import { WeekDayColumn } from './week-day-column'
import { CalendarTimeline } from './calendar-timeline'
import { getWeekDays, getVisibleHours, groupBookings } from '../../utils/calendar-helpers'

import type { IBooking } from '../../types/calendar'

interface IProps {
  singleDayBookings: IBooking[]
  multiDayBookings: IBooking[]
}

export function CalendarWeekView({ singleDayBookings, multiDayBookings }: IProps) {
  const { selectedDate, visibleHours, isHydrated } = useCalendar()

  const weekDays = useMemo(() => getWeekDays(selectedDate), [selectedDate])

  const { hours, earliestBookingHour, latestBookingHour } = useMemo(
    () => getVisibleHours(visibleHours, singleDayBookings),
    [visibleHours, singleDayBookings]
  )

  return (
    <div className="flex h-full">
      {/* Time column */}
      <div className="w-16 border-r border-gray-200">
        <div className="h-16 border-b border-gray-200" /> {/* Header spacer */}
        <CalendarTimeline 
          firstVisibleHour={earliestBookingHour} 
          lastVisibleHour={latestBookingHour} 
        />
      </div>

      {/* Days grid */}
      <div className="flex flex-1">
        {/* Week header */}
        <div className="flex-1">
          <div className="grid grid-cols-7 border-b border-gray-200">
            {weekDays.map(day => {
              const isToday = isHydrated && new Date().toDateString() === day.toDateString()
              
              return (
                <div key={day.toISOString()} className="flex flex-col items-center py-3 px-2 border-r border-gray-200 last:border-r-0">
                  <div className="text-xs font-medium text-gray-500 uppercase">
                    {format(day, 'EEE')}
                  </div>
                  <div className={`text-lg font-semibold mt-1 ${
                    isToday
                      ? 'bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center' 
                      : 'text-gray-900'
                  }`}>
                    {format(day, 'd')}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Days content */}
          <div className="grid grid-cols-7 h-full">
            {weekDays.map(day => {
              const dayBookings = [...singleDayBookings, ...multiDayBookings].filter(booking => {
                const bookingStart = new Date(booking.startDate)
                const bookingEnd = new Date(booking.endDate)
                const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, 0, 0)
                const dayEnd = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 23, 59, 59)
                
                return bookingStart <= dayEnd && bookingEnd >= dayStart
              })

              const groupedBookings = groupBookings(dayBookings)

              return (
                <WeekDayColumn
                  key={day.toISOString()}
                  day={day}
                  bookingGroups={groupedBookings}
                  hours={hours}
                  earliestHour={earliestBookingHour}
                  latestHour={latestBookingHour}
                />
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
} 