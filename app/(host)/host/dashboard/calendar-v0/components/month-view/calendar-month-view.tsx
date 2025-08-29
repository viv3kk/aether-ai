import { useMemo } from 'react'
import { parseISO, startOfDay, eachDayOfInterval } from 'date-fns'

import { useCalendar } from '../calendar-context'
import { DayCell } from './day-cell'
import { BookingBadge } from './booking-badge'
import { getCalendarCells, calculateMonthBookingPositions } from '../../utils/calendar-helpers'

import type { IBooking } from '../../types/calendar'

interface IProps {
  singleDayBookings: IBooking[]
  multiDayBookings: IBooking[]
}

interface CalendarCell {
  date: Date
}

const WEEK_DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"]

// Helper to calculate multi-day event overlays - COMPLETELY REWRITTEN
function calculateMultiDayOverlays(multiDayBookings: IBooking[], cells: CalendarCell[]) {
  const overlays: Array<{
    booking: IBooking
    row: number
    startCol: number
    span: number
    position: number
  }> = []

  // Create a grid map for easy lookup
  const gridMap = new Map()
  cells.forEach((cell, index) => {
    const row = Math.floor(index / 7)
    const col = index % 7
    gridMap.set(cell.date.toDateString(), { row, col, index })
  })

  // Track used positions per row - CRITICAL: Each row is independent
  const rowPositions = new Map<number, Set<number>>()

  // Sort bookings by start date and duration
  const sortedBookings = [...multiDayBookings].sort((a, b) => {
    const startDiff = parseISO(a.startDate).getTime() - parseISO(b.startDate).getTime()
    if (startDiff !== 0) return startDiff
    // Secondary sort by duration (longer events first for better layout)
    const aDuration = parseISO(a.endDate).getTime() - parseISO(a.startDate).getTime()
    const bDuration = parseISO(b.endDate).getTime() - parseISO(b.startDate).getTime()
    return bDuration - aDuration
  })

  sortedBookings.forEach(booking => {
    const startDate = parseISO(booking.startDate)
    const endDate = parseISO(booking.endDate)
    
    // Get all days this booking spans
    const days = eachDayOfInterval({ start: startOfDay(startDate), end: startOfDay(endDate) })
    
    // CRITICAL FIX: Group days by row and create separate overlay for each row
    const daysByRow = new Map<number, Date[]>()
    
    days.forEach(day => {
      const gridInfo = gridMap.get(day.toDateString())
      if (gridInfo) {
        const { row } = gridInfo
        if (!daysByRow.has(row)) {
          daysByRow.set(row, [])
        }
        daysByRow.get(row)!.push(day)
      }
    })

    // Create separate overlay for each row - NO CROSS-ROW SPANS
    daysByRow.forEach((rowDays, row) => {
      // Sort days in this row
      rowDays.sort((a, b) => a.getTime() - b.getTime())
      
      // Get start and end columns for this row
      const firstDay = rowDays[0]
      const lastDay = rowDays[rowDays.length - 1]
      
      const startGridInfo = gridMap.get(firstDay.toDateString())
      const endGridInfo = gridMap.get(lastDay.toDateString())
      
      if (startGridInfo && endGridInfo) {
        const startCol = startGridInfo.col
        const endCol = endGridInfo.col
        const span = endCol - startCol + 1

        // Find available position for this row - ALWAYS START FROM POSITION 0
        if (!rowPositions.has(row)) {
          rowPositions.set(row, new Set())
        }
        
        const usedPositions = rowPositions.get(row)!
        let position = 0
        while (usedPositions.has(position)) {
          position++
        }
        usedPositions.add(position)

        overlays.push({
          booking,
          row,
          startCol,
          span,
          position
        })
      }
    })
  })

  return overlays
}

export function CalendarMonthView({ singleDayBookings, multiDayBookings }: IProps) {
  const { selectedDate } = useCalendar()

  const cells = useMemo(() => getCalendarCells(selectedDate), [selectedDate])

  const bookingPositions = useMemo(
    () => calculateMonthBookingPositions([], singleDayBookings, selectedDate),
    [singleDayBookings, selectedDate]
  )

  const multiDayOverlays = useMemo(
    () => calculateMultiDayOverlays(multiDayBookings, cells),
    [multiDayBookings, cells]
  )

  // Calculate the maximum number of overlays per row
  const maxOverlaysPerRow = useMemo(() => {
    const rowCounts = new Map<number, number>()
    multiDayOverlays.forEach(overlay => {
      const currentCount = rowCounts.get(overlay.row) || 0
      rowCounts.set(overlay.row, Math.max(currentCount, overlay.position + 1))
    })
    return Math.max(...Array.from(rowCounts.values()), 0)
  }, [multiDayOverlays])

  return (
    <div className="relative">
      {/* Week day headers */}
      <div className="grid grid-cols-7 divide-x bg-gray-50">
        {WEEK_DAYS.map(day => (
          <div key={day} className="flex items-center justify-center py-3">
            <span className="text-xs font-medium text-gray-500">{day}</span>
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 divide-x divide-y border-t relative">
        {cells.map(cell => (
          <DayCell 
            key={cell.date.toISOString()} 
            cell={cell} 
            bookings={singleDayBookings} 
            bookingPositions={bookingPositions}
            multiDayBookings={[]}
            overlayOffset={maxOverlaysPerRow * 26} // 26px per overlay for proper spacing
          />
        ))}
        
        {/* Multi-day event overlays - FIXED: Proper row-based positioning */}
        {multiDayOverlays.map((overlay, index) => (
          <div
            key={`${overlay.booking.id}-${overlay.row}-${overlay.startCol}-${index}`}
            className="absolute pointer-events-auto z-10" // REDUCED z-index to stay below day numbers
            style={{
              // FIXED: Consistent top positioning within each row
              top: `calc(${overlay.row * 120}px + 48px + 32px + ${overlay.position * 26}px)`, // row*height + header + day_number + position*spacing
              left: `calc(${overlay.startCol * (100 / 7)}% + 2px)`, // Column position
              width: `calc(${overlay.span * (100 / 7)}% - 4px)`, // Span width
              height: '22px', // Consistent height
            }}
          >
            <BookingBadge 
              booking={overlay.booking}
              cellDate={new Date()}
              isFirstDay={true}
              isLastDay={false}
              isContinuation={false}
              isOverlay={true}
            />
          </div>
        ))}
      </div>
    </div>
  )
}