'use client'

import { useMemo } from 'react'
import { isSameDay, parseISO } from 'date-fns'

import { useCalendar } from './calendar-context'
import { CalendarHeader } from './header/calendar-header'
import { CalendarMonthView } from './month-view/calendar-month-view'
import { CalendarWeekView } from './week-view/calendar-week-view'
import { CalendarDayView } from './day-view/calendar-day-view'
import { CalendarYearView } from './year-view/calendar-year-view'
import { CalendarAgendaView } from './agenda-view/calendar-agenda-view'

import type { TCalendarView } from '../types/calendar'

interface IProps {
  view?: TCalendarView
}

export function ClientContainer({ view: initialView }: IProps) {
  const { selectedDate, filters, bookings, searchQuery, currentView } = useCalendar()
  
  const view = initialView || currentView

  const filteredBookings = useMemo(() => {
    return bookings.filter(booking => {
      // Filter by vehicle
      if (filters.vehicleId !== "all" && booking.vehicleId !== filters.vehicleId) {
        return false
      }

      // Filter by status  
      if (filters.status !== "all" && booking.status !== filters.status) {
        return false
      }

      // Filter by location
      if (filters.location !== "all" && booking.vehicle.location !== filters.location) {
        return false
      }

      // Filter by event type
      if (filters.eventType !== "all" && booking.eventType !== filters.eventType) {
        return false
      }

      // Search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase()
        const searchableText = [
          booking.renterName,
          booking.title,
          booking.vehicle.name,
          booking.vehicle.licensePlate,
          booking.id.toString()
        ].join(' ').toLowerCase()
        
        if (!searchableText.includes(query)) {
          return false
        }
      }

      // Date filtering based on view
      const bookingStartDate = parseISO(booking.startDate)
      const bookingEndDate = parseISO(booking.endDate)

      if (view === "year") {
        const yearStart = new Date(selectedDate.getFullYear(), 0, 1)
        const yearEnd = new Date(selectedDate.getFullYear(), 11, 31, 23, 59, 59, 999)
        return bookingStartDate <= yearEnd && bookingEndDate >= yearStart
      }

      if (view === "month" || view === "agenda") {
        const monthStart = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
        const monthEnd = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0, 23, 59, 59, 999)
        return bookingStartDate <= monthEnd && bookingEndDate >= monthStart
      }

      if (view === "week") {
        const dayOfWeek = selectedDate.getDay()
        const weekStart = new Date(selectedDate)
        weekStart.setDate(selectedDate.getDate() - dayOfWeek)
        weekStart.setHours(0, 0, 0, 0)

        const weekEnd = new Date(weekStart)
        weekEnd.setDate(weekStart.getDate() + 6)
        weekEnd.setHours(23, 59, 59, 999)

        return bookingStartDate <= weekEnd && bookingEndDate >= weekStart
      }

      if (view === "day") {
        const dayStart = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 0, 0, 0)
        const dayEnd = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 23, 59, 59)
        return bookingStartDate <= dayEnd && bookingEndDate >= dayStart
      }

      return true
    })
  }, [selectedDate, filters, bookings, searchQuery, view])

  const singleDayBookings = filteredBookings.filter(booking => {
    const startDate = parseISO(booking.startDate)
    const endDate = parseISO(booking.endDate)
    return isSameDay(startDate, endDate)
  })

  const multiDayBookings = filteredBookings.filter(booking => {
    const startDate = parseISO(booking.startDate)
    const endDate = parseISO(booking.endDate)
    return !isSameDay(startDate, endDate)
  })

  // For year view, we only care about the start date
  // by using the same date for both start and end,
  // we ensure only the start day will show a dot
  const bookingStartDates = useMemo(() => {
    return filteredBookings.map(booking => ({ ...booking, endDate: booking.startDate }))
  }, [filteredBookings])

  const renderCalendarView = () => {
    switch (view) {
      case "day":
        return (
          <CalendarDayView 
            singleDayBookings={singleDayBookings} 
            multiDayBookings={multiDayBookings} 
          />
        )
      case "week":
        return (
          <CalendarWeekView 
            singleDayBookings={singleDayBookings} 
            multiDayBookings={multiDayBookings} 
          />
        )
      case "month":
        return (
          <CalendarMonthView 
            singleDayBookings={singleDayBookings} 
            multiDayBookings={multiDayBookings} 
          />
        )
      case "year":
        return (
          <CalendarYearView 
            allBookings={bookingStartDates} 
          />
        )
      case "agenda":
        return (
          <CalendarAgendaView 
            singleDayBookings={singleDayBookings} 
            multiDayBookings={multiDayBookings} 
          />
        )
      default:
        return (
          <CalendarMonthView 
            singleDayBookings={singleDayBookings} 
            multiDayBookings={multiDayBookings} 
          />
        )
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <CalendarHeader view={view} bookings={filteredBookings} />
      
      <div className="calendar-content">
        {renderCalendarView()}
      </div>
    </div>
  )
} 