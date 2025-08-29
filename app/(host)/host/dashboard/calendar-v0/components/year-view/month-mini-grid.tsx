import { format, isSameMonth, parseISO } from 'date-fns'
import { cn } from '@/lib/utils'

import { useCalendar } from '../calendar-context'
import { getCalendarCells } from '../../utils/calendar-helpers'

import type { IBooking } from '../../types/calendar'

interface IProps {
  monthDate: Date
  bookings: IBooking[]
}

export function MonthMiniGrid({ monthDate, bookings }: IProps) {
  const { selectedDate, setSelectedDate, isHydrated } = useCalendar()
  
  const cells = getCalendarCells(monthDate)
  const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

  const getBookingsForDay = (date: Date) => {
    return bookings.filter(booking => {
      const bookingStart = parseISO(booking.startDate)
      return bookingStart.toDateString() === date.toDateString()
    })
  }

  const isSelectedMonth = isSameMonth(monthDate, selectedDate)

  return (
    <div 
      className={cn(
        "bg-white rounded-lg border border-gray-200 p-4 cursor-pointer hover:shadow-md transition-shadow",
        isSelectedMonth && "ring-2 ring-blue-500"
      )}
      onClick={() => setSelectedDate(monthDate)}
    >
      {/* Month header */}
      <div className="text-center mb-3">
        <h3 className="font-semibold text-gray-900">
          {format(monthDate, 'MMM')}
        </h3>
      </div>

      {/* Week days header */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekDays.map(day => (
          <div key={day} className="text-center text-xs font-medium text-gray-500 p-1">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map(cell => {
          const dayBookings = getBookingsForDay(cell.date)
          const isToday = isHydrated && new Date().toDateString() === cell.date.toDateString()
          
          return (
            <div
              key={cell.date.toISOString()}
              className={cn(
                "relative aspect-square flex items-center justify-center text-xs",
                !cell.currentMonth && "text-gray-300",
                cell.currentMonth && "text-gray-700 hover:bg-gray-100",
                isToday && "bg-blue-600 text-white rounded-full"
              )}
            >
              <span>{cell.day}</span>
              
              {/* Booking dots */}
              {dayBookings.length > 0 && (
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 flex gap-0.5">
                  {dayBookings.slice(0, 3).map((booking) => (
                    <div
                      key={booking.id}
                      className={cn(
                        "w-1 h-1 rounded-full",
                        booking.status === 'pending' && "bg-yellow-500",
                        booking.status === 'confirmed' && "bg-green-500",
                        booking.status === 'cancelled' && "bg-gray-500",
                        booking.status === 'completed' && "bg-blue-500",
                        booking.eventType === 'maintenance' && "bg-purple-500",
                        booking.eventType === 'blocked' && "bg-red-500"
                      )}
                    />
                  ))}
                  {dayBookings.length > 3 && (
                    <div className="w-1 h-1 rounded-full bg-gray-400" />
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
} 