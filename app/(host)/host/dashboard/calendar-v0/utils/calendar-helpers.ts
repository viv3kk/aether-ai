import {
  addDays,
  addMonths,
  addWeeks,
  subDays,
  subMonths,
  subWeeks,
  isSameWeek,
  isSameDay,
  isSameMonth,
  startOfWeek,
  startOfMonth,
  endOfMonth,
  endOfWeek,
  format,
  parseISO,
  differenceInMinutes,
  eachDayOfInterval,
  startOfDay,
  endOfYear,
  startOfYear,
  subYears,
  addYears,
  isSameYear,
  isWithinInterval,
} from 'date-fns'

import type { ICalendarCell, IBooking, IBookingWithPosition } from '../types/calendar'
import type { TCalendarView, TVisibleHours, TWorkingHours } from '../types/calendar'

// ================ Header helper functions ================ //

export function rangeText(view: TCalendarView, date: Date) {
  const formatString = 'MMM d, yyyy'
  let start: Date
  let end: Date

  switch (view) {
    case 'agenda':
      start = startOfMonth(date)
      end = endOfMonth(date)
      break
    case 'year':
      start = startOfYear(date)
      end = endOfYear(date)
      break
    case 'month':
      start = startOfMonth(date)
      end = endOfMonth(date)
      break
    case 'week':
      start = startOfWeek(date)
      end = endOfWeek(date)
      break
    case 'day':
      return format(date, formatString)
    default:
      return 'Error while formatting '
  }

  return `${format(start, formatString)} - ${format(end, formatString)}`
}

export function navigateDate(date: Date, view: TCalendarView, direction: 'previous' | 'next'): Date {
  const operations = {
    agenda: direction === 'next' ? addMonths : subMonths,
    year: direction === 'next' ? addYears : subYears,
    month: direction === 'next' ? addMonths : subMonths,
    week: direction === 'next' ? addWeeks : subWeeks,
    day: direction === 'next' ? addDays : subDays,
  }

  return operations[view](date, 1)
}

export function getBookingsCount(bookings: IBooking[], date: Date, view: TCalendarView): number {
  const compareFns = {
    agenda: isSameMonth,
    year: isSameYear,
    day: isSameDay,
    week: isSameWeek,
    month: isSameMonth,
  }

  return bookings.filter(booking => compareFns[view](new Date(booking.startDate), date)).length
}

// ================ Week and day view helper functions ================ //

export function getCurrentBookings(bookings: IBooking[]) {
  const now = new Date()
  return bookings.filter(booking => 
    isWithinInterval(now, { start: parseISO(booking.startDate), end: parseISO(booking.endDate) })
  ) || null
}

export function groupBookings(dayBookings: IBooking[]): IBooking[][] {
  const sortedBookings = dayBookings.sort((a, b) => parseISO(a.startDate).getTime() - parseISO(b.startDate).getTime())
  const groups: IBooking[][] = []

  for (const booking of sortedBookings) {
    const bookingStart = parseISO(booking.startDate)

    let placed = false
    for (const group of groups) {
      const lastBookingInGroup = group[group.length - 1]
      const lastBookingEnd = parseISO(lastBookingInGroup.endDate)

      if (bookingStart >= lastBookingEnd) {
        group.push(booking)
        placed = true
        break
      }
    }

    if (!placed) groups.push([booking])
  }

  return groups
}

export function getBookingBlockStyle(
  booking: IBooking, 
  day: Date, 
  groupIndex: number, 
  groupSize: number, 
  visibleHoursRange?: { from: number; to: number }
) {
  const startDate = parseISO(booking.startDate)
  const dayStart = new Date(day.setHours(0, 0, 0, 0))
  const bookingStart = startDate < dayStart ? dayStart : startDate
  const startMinutes = differenceInMinutes(bookingStart, dayStart)

  let top
  if (visibleHoursRange) {
    const visibleStartMinutes = visibleHoursRange.from * 60
    const visibleEndMinutes = visibleHoursRange.to * 60
    const visibleRangeMinutes = visibleEndMinutes - visibleStartMinutes
    top = ((startMinutes - visibleStartMinutes) / visibleRangeMinutes) * 100
  } else {
    top = (startMinutes / 1440) * 100
  }

  const width = 100 / groupSize
  const left = groupIndex * width

  return { top: `${top}%`, width: `${width}%`, left: `${left}%` }
}

export function isWorkingHour(day: Date, hour: number, workingHours: TWorkingHours) {
  const dayIndex = day.getDay() as keyof typeof workingHours
  const dayHours = workingHours[dayIndex]
  return hour >= dayHours.from && hour < dayHours.to
}

export function getVisibleHours(visibleHours: TVisibleHours, singleDayBookings: IBooking[]) {
  let earliestBookingHour = visibleHours.from
  let latestBookingHour = visibleHours.to

  singleDayBookings.forEach(booking => {
    const startHour = parseISO(booking.startDate).getHours()
    const endTime = parseISO(booking.endDate)
    const endHour = endTime.getHours() + (endTime.getMinutes() > 0 ? 1 : 0)
    if (startHour < earliestBookingHour) earliestBookingHour = startHour
    if (endHour > latestBookingHour) latestBookingHour = endHour
  })

  latestBookingHour = Math.min(latestBookingHour, 24)

  const hours = Array.from({ length: latestBookingHour - earliestBookingHour }, (_, i) => i + earliestBookingHour)

  return { hours, earliestBookingHour, latestBookingHour }
}

// ================ Month view helper functions ================ //

export function getCalendarCells(selectedDate: Date): ICalendarCell[] {
  const currentYear = selectedDate.getFullYear()
  const currentMonth = selectedDate.getMonth()

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate()
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay()

  const daysInMonth = getDaysInMonth(currentYear, currentMonth)
  const firstDayOfMonth = getFirstDayOfMonth(currentYear, currentMonth)
  const daysInPrevMonth = getDaysInMonth(currentYear, currentMonth - 1)
  const totalDays = firstDayOfMonth + daysInMonth

  const prevMonthCells = Array.from({ length: firstDayOfMonth }, (_, i) => ({
    day: daysInPrevMonth - firstDayOfMonth + i + 1,
    currentMonth: false,
    date: new Date(currentYear, currentMonth - 1, daysInPrevMonth - firstDayOfMonth + i + 1),
  }))

  const currentMonthCells = Array.from({ length: daysInMonth }, (_, i) => ({
    day: i + 1,
    currentMonth: true,
    date: new Date(currentYear, currentMonth, i + 1),
  }))

  const nextMonthCells = Array.from({ length: (7 - (totalDays % 7)) % 7 }, (_, i) => ({
    day: i + 1,
    currentMonth: false,
    date: new Date(currentYear, currentMonth + 1, i + 1),
  }))

  return [...prevMonthCells, ...currentMonthCells, ...nextMonthCells]
}

export function calculateMonthBookingPositions(multiDayBookings: IBooking[], singleDayBookings: IBooking[], selectedDate: Date) {
  const bookingPositions: Record<string, number> = {}
  const cells = getCalendarCells(selectedDate)
  const cellsByDate = new Map<string, ICalendarCell>()
  
  cells.forEach(cell => {
    cellsByDate.set(cell.date.toDateString(), cell)
  })

  // Track used positions for each day to avoid overlaps
  const dailyPositions = new Map<string, Set<number>>()

  // Initialize daily position tracking
  cells.forEach(cell => {
    dailyPositions.set(cell.date.toDateString(), new Set())
  })

  // Sort all bookings by start date first
  const allBookings = [...multiDayBookings, ...singleDayBookings].sort((a, b) => 
    parseISO(a.startDate).getTime() - parseISO(b.startDate).getTime()
  )

  // Process bookings in chronological order
  allBookings.forEach(booking => {
    const startDate = parseISO(booking.startDate)
    const endDate = parseISO(booking.endDate)
    
    // Get all days this booking spans
    const daysOfBooking = eachDayOfInterval({ start: startDate, end: endDate })
    
    // Find the lowest available position across all days of this booking
    let availablePosition = 0
    let positionFound = false
    
    while (!positionFound) {
      let canUsePosition = true
      
      // Check if this position is available for ALL days of the booking
      for (const day of daysOfBooking) {
        const dayString = day.toDateString()
        const cell = cellsByDate.get(dayString)
        
        if (cell) {
          const dayPositions = dailyPositions.get(dayString)
          if (dayPositions && dayPositions.has(availablePosition)) {
            canUsePosition = false
            break
          }
        }
      }
      
      if (canUsePosition) {
        // Reserve this position for all days of the booking
        daysOfBooking.forEach(day => {
          const dayString = day.toDateString()
          const cell = cellsByDate.get(dayString)
          
          if (cell) {
            const dayPositions = dailyPositions.get(dayString)
            if (dayPositions) {
              dayPositions.add(availablePosition)
            }
            bookingPositions[`${booking.id}-${dayString}`] = availablePosition
          }
        })
        positionFound = true
      } else {
        availablePosition++
      }
    }
  })

  return bookingPositions
}

export function getMonthCellBookings(date: Date, bookings: IBooking[], bookingPositions: Record<string, number>): IBookingWithPosition[] {
  const dayStart = startOfDay(date)
  const dayEnd = new Date(dayStart)
  dayEnd.setHours(23, 59, 59, 999)

  const cellBookings = bookings.filter(booking => {
    const bookingStart = parseISO(booking.startDate)
    const bookingEnd = parseISO(booking.endDate)
    
    return bookingStart <= dayEnd && bookingEnd >= dayStart
  })

  return cellBookings.map(booking => {
    const bookingStart = parseISO(booking.startDate)
    const bookingEnd = parseISO(booking.endDate)
    
    // Fix the logic for multi-day spans
    const bookingStartDay = startOfDay(bookingStart)
    const bookingEndDay = startOfDay(bookingEnd)
    const currentDay = startOfDay(date)
    
    const isMultiDay = bookingStartDay.getTime() !== bookingEndDay.getTime()
    const isFirstDay = bookingStartDay.getTime() === currentDay.getTime()
    const isLastDay = bookingEndDay.getTime() === currentDay.getTime()
    const isContinuation = !isFirstDay && !isLastDay && isMultiDay
    
    return {
      ...booking,
      position: bookingPositions[`${booking.id}-${date.toDateString()}`] || 0,
      isFirstDay: isFirstDay && isMultiDay,
      isLastDay: isLastDay && isMultiDay,
      isContinuation: isContinuation,
    }
  }).sort((a, b) => (a.position || 0) - (b.position || 0))
}

// ================ Year view helper functions ================ //

export function getYearMonths(selectedDate: Date) {
  const year = selectedDate.getFullYear()
  const months = []
  
  for (let month = 0; month < 12; month++) {
    months.push(new Date(year, month, 1))
  }
  
  return months
}

export function getMonthBookingsCount(bookings: IBooking[], monthDate: Date): number {
  return bookings.filter(booking => 
    isSameMonth(parseISO(booking.startDate), monthDate)
  ).length
}

// ================ Week view helper functions ================ //

export function getWeekDays(selectedDate: Date): Date[] {
  const weekStart = startOfWeek(selectedDate)
  return eachDayOfInterval({
    start: weekStart,
    end: addDays(weekStart, 6)
  })
}

export function getWeekBookings(bookings: IBooking[], weekDate: Date): IBooking[] {
  const weekStart = startOfWeek(weekDate)
  const weekEnd = endOfWeek(weekDate)
  
  return bookings.filter(booking => {
    const bookingStart = parseISO(booking.startDate)
    const bookingEnd = parseISO(booking.endDate)
    
    return bookingStart <= weekEnd && bookingEnd >= weekStart
  })
}

// ================ Agenda view helper functions ================ //

export function getAgendaBookings(bookings: IBooking[], selectedDate: Date): Record<string, IBooking[]> {
  const monthStart = startOfMonth(selectedDate)
  const monthEnd = endOfMonth(selectedDate)
  
  const monthBookings = bookings.filter(booking => {
    const bookingStart = parseISO(booking.startDate)
    const bookingEnd = parseISO(booking.endDate)
    
    return bookingStart <= monthEnd && bookingEnd >= monthStart
  })

  // Group by date
  const bookingsByDate: Record<string, IBooking[]> = {}
  
  monthBookings.forEach(booking => {
    const bookingStart = parseISO(booking.startDate)
    const dateKey = format(bookingStart, 'yyyy-MM-dd')
    
    if (!bookingsByDate[dateKey]) {
      bookingsByDate[dateKey] = []
    }
    
    bookingsByDate[dateKey].push(booking)
  })

  return bookingsByDate
}

// ================ Color helpers ================ //

export function getBookingColor(booking: IBooking): string {
  // Color coding based on event type and status
  if (booking.eventType === 'maintenance') {
    return 'purple' // Purple for maintenance
  }
  
  if (booking.eventType === 'blocked') {
    return 'red' // Red for blocked/unavailable
  }
  
  // For bookings, color by status
  switch (booking.status) {
    case 'pending':
      return 'yellow' // Yellow for pending
    case 'confirmed':
      return 'green' // Green for confirmed
    case 'cancelled':
      return 'gray' // Gray for cancelled
    case 'completed':
      return 'blue' // Blue for completed
    default:
      return 'blue'
  }
}

export function getBookingBadgeClass(booking: IBooking): string {
  const color = getBookingColor(booking)
  
  const colorClasses = {
    yellow: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    green: 'bg-green-100 text-green-800 border-green-200', 
    red: 'bg-red-100 text-red-800 border-red-200',
    purple: 'bg-purple-100 text-purple-800 border-purple-200',
    blue: 'bg-blue-100 text-blue-800 border-blue-200',
    gray: 'bg-gray-100 text-gray-800 border-gray-200',
    orange: 'bg-orange-100 text-orange-800 border-orange-200',
  }
  
  return colorClasses[color as keyof typeof colorClasses] || colorClasses.blue
} 