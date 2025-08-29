import { cn } from '@/lib/utils'
import { getMonthCellBookings } from '../../utils/calendar-helpers'
import { BookingBadge } from './booking-badge'
import { useCalendar } from '../calendar-context'

import type { ICalendarCell, IBooking } from '../../types/calendar'

interface IProps {
  cell: ICalendarCell
  bookings: IBooking[]
  bookingPositions: Record<string, number>
  multiDayBookings?: IBooking[] // Optional prop for backwards compatibility
  overlayOffset?: number // Offset to account for multi-day overlays above
}

export function DayCell({ 
  cell, 
  bookings, 
  bookingPositions, 
  overlayOffset = 0 
}: IProps) {
  const { isHydrated } = useCalendar()
  
  // Only process single-day bookings in the cell
  const cellBookings = getMonthCellBookings(cell.date, bookings, bookingPositions)
  
  // FIXED: Precise space calculations
  const dayNumberHeight = 32 // Space for day number
  const topPadding = 2
  const bottomPadding = 2
  const minCellHeight = 120
  
  // Available height for single-day events = Total - Day number - Overlays - Padding
  const availableHeight = minCellHeight - dayNumberHeight - overlayOffset - topPadding - bottomPadding
  
  // Each single-day booking needs 24px (22px height + 2px margin)
  const bookingHeight = 24
  const maxDisplayedBookings = Math.max(0, Math.floor(availableHeight / bookingHeight))
  
  // Show limited bookings with proper overflow handling
  const displayedBookings = cellBookings.slice(0, maxDisplayedBookings)
  const hiddenBookingsCount = cellBookings.length - maxDisplayedBookings

  // Only calculate isToday after hydration to prevent server/client mismatch
  const isToday = isHydrated && new Date().toDateString() === cell.date.toDateString()

  return (
    <div 
      className={cn(
        "border-gray-200 relative flex flex-col",
        !cell.currentMonth && "bg-gray-50"
      )}
      style={{ 
        minHeight: `${minCellHeight}px`,
        maxHeight: `${minCellHeight}px`,
        overflow: 'visible', // CHANGED: Allow day numbers to be visible
        padding: '6px 4px'
      }}
    >
      {/* CRITICAL FIX: Day number with HIGHEST z-index - ALWAYS VISIBLE */}
      <div 
        className="flex items-center justify-between relative flex-shrink-0 bg-white" // ADDED: bg-white for contrast
        style={{ 
          height: `${dayNumberHeight}px`,
          zIndex: 50, // HIGHEST z-index to stay above everything
          position: 'relative'
        }}
      >
        <span className={cn(
          "text-sm font-bold leading-none bg-white px-1 rounded", // ENHANCED: Bold + background for visibility
          !cell.currentMonth && "text-gray-400",
          cell.currentMonth && "text-gray-900",
          isToday && "bg-blue-600 text-white rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold shadow-md"
        )}>
          {cell.day}
        </span>
      </div>

      {/* Single-day bookings positioned below overlays */}
      <div 
        className="flex flex-col gap-1 relative" 
        style={{ 
          marginTop: `${overlayOffset}px`, // Space for overlays
          height: `${availableHeight}px`,
          overflow: 'hidden',
          zIndex: 5 // Lower than day numbers but above grid
        }}
      >
        {displayedBookings.map((booking) => (
          <BookingBadge 
            key={`${booking.id}-${cell.date.toDateString()}`} 
            booking={booking} 
            cellDate={cell.date}
            isFirstDay={booking.isFirstDay}
            isLastDay={booking.isLastDay}
            isContinuation={booking.isContinuation}
          />
        ))}
        
        {/* "+X more" indicator */}
        {hiddenBookingsCount > 0 && (
          <div className="text-xs text-gray-600 font-medium px-2 py-1 bg-gray-100 rounded border truncate">
            +{hiddenBookingsCount} more event{hiddenBookingsCount > 1 ? 's' : ''}
          </div>
        )}
      </div>
    </div>
  )
} 