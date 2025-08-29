import { cn } from '@/lib/utils'
import { getBookingBadgeClass } from '../../utils/calendar-helpers'

import type { IBooking } from '../../types/calendar'

interface IProps {
  booking: IBooking
  cellDate: Date
  isFirstDay?: boolean
  isLastDay?: boolean
  isContinuation?: boolean
  isOverlay?: boolean // New prop to indicate if this is a multi-day overlay
}

export function BookingBadge({ 
  booking, 
  isOverlay = false 
}: IProps) {
  const badgeClass = getBookingBadgeClass(booking)

  // Get the display text based on event type and position
  const getDisplayText = () => {
    if (booking.eventType === 'maintenance') {
      return `${booking.vehicle.name} - Maintenance`
    }
    if (booking.eventType === 'blocked') {
      return `${booking.vehicle.name} - Blocked`
    }
    // For bookings, show vehicle and renter
    return `${booking.vehicle.name} - ${booking.renterName}`
  }


  // For overlays, use simpler styling with better proportions
  if (isOverlay) {
    return (
      <div
        className={cn(
          "px-3 py-1 text-xs font-medium cursor-pointer hover:opacity-90 rounded-md border w-full h-full flex items-center shadow-sm",
          badgeClass
        )}
        title={`${booking.title} - ${booking.description}`}
      >
        <div className="flex items-center justify-between w-full min-w-0">
          <span className="truncate flex-1 font-medium">{getDisplayText()}</span>
          <span className="ml-2 text-xs opacity-80 flex-shrink-0">→</span>
        </div>
      </div>
    )
  }

  // For regular single-day bookings in cells
  return (
    <div
      className={cn(
        "px-2 py-1.5 text-xs font-medium cursor-pointer hover:opacity-90 relative flex items-center rounded border shadow-sm",
        badgeClass,
        "min-h-[22px]" // Consistent height
      )}
      title={`${booking.title} - ${booking.description}`}
    >
      <div className="flex items-center justify-between w-full min-w-0">
        <span className="truncate flex-1">{getDisplayText()}</span>
      </div>
    </div>
  )
} 