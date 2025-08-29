import { format, parseISO, differenceInMinutes } from 'date-fns'
import { cn } from '@/lib/utils'
import { getBookingBadgeClass } from '../../utils/calendar-helpers'

import type { IBooking } from '../../types/calendar'

interface IProps {
  booking: IBooking
  day: Date
  groupIndex: number
  groupSize: number
  earliestHour: number
  latestHour: number
}

export function BookingBlock({ booking, day, groupIndex, groupSize, earliestHour, latestHour }: IProps) {
  const startDate = parseISO(booking.startDate)
  const endDate = parseISO(booking.endDate)
  
  // Calculate position and size
  const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate(), earliestHour, 0, 0)
  const dayEnd = new Date(day.getFullYear(), day.getMonth(), day.getDate(), latestHour, 0, 0)
  
  const blockStart = startDate < dayStart ? dayStart : startDate
  const blockEnd = endDate > dayEnd ? dayEnd : endDate
  
  const startMinutes = differenceInMinutes(blockStart, dayStart)
  const duration = differenceInMinutes(blockEnd, blockStart)
  
  const totalMinutes = (latestHour - earliestHour) * 60
  const top = (startMinutes / totalMinutes) * 100
  const height = (duration / totalMinutes) * 100
  
  const width = 100 / groupSize
  const left = groupIndex * width
  
  const badgeClass = getBookingBadgeClass(booking)

  return (
    <div
      className={cn(
        "absolute pointer-events-auto cursor-pointer rounded border-l-4 p-1 text-xs font-medium shadow-sm hover:shadow-md transition-shadow",
        badgeClass
      )}
      style={{
        top: `${top}%`,
        height: `${Math.max(height, 2)}%`, // Minimum height for visibility
        left: `${left}%`,
        width: `${width - 1}%`, // Small gap between overlapping events
      }}
      title={`${booking.title} - ${format(startDate, 'h:mm a')} to ${format(endDate, 'h:mm a')}`}
    >
      <div className="truncate">
        <div className="font-semibold">{booking.vehicle.name}</div>
        <div className="text-xs opacity-90">
          {booking.eventType === 'booking' ? booking.renterName : booking.eventType}
        </div>
        <div className="text-xs opacity-75">
          {format(startDate, 'h:mm a')} - {format(endDate, 'h:mm a')}
        </div>
      </div>
    </div>
  )
} 