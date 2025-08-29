import { BookingBlock } from './booking-block'
import { useCalendar } from '../calendar-context'
import { isWorkingHour } from '../../utils/calendar-helpers'

import type { IBooking } from '../../types/calendar'

interface IProps {
  day: Date
  bookingGroups: IBooking[][]
  hours: number[]
  earliestHour: number
  latestHour: number
}

export function WeekDayColumn({ day, bookingGroups, hours, earliestHour, latestHour }: IProps) {
  const { workingHours } = useCalendar()

  return (
    <div className="relative border-r border-gray-200 last:border-r-0">
      {/* Hour slots */}
      {hours.map(hour => (
        <div
          key={hour}
          className={`h-16 border-b border-gray-100 ${
            isWorkingHour(day, hour, workingHours) 
              ? 'bg-white' 
              : 'bg-gray-50'
          }`}
        />
      ))}

      {/* Booking blocks */}
      <div className="absolute inset-0 pointer-events-none">
        {bookingGroups.map((group, groupIndex) =>
          group.map((booking) => (
            <BookingBlock
              key={booking.id}
              booking={booking}
              day={day}
              groupIndex={groupIndex}
              groupSize={bookingGroups.length}
              earliestHour={earliestHour}
              latestHour={latestHour}
            />
          ))
        )}
      </div>
    </div>
  )
} 