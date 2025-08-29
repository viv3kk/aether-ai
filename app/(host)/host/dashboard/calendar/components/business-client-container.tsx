'use client'

import { useMemo } from 'react'
import { isSameDay, parseISO } from 'date-fns'

import { useCalendar } from '../contexts/calendar-context'
import { BusinessCalendarHeader } from './header/business-calendar-header'
import { CalendarMonthView } from './month-view/calendar-month-view'
import { CalendarWeekView } from './week-view/calendar-week-view'
import { CalendarDayView } from './day-view/calendar-day-view'
import { CalendarYearView } from './year-view/calendar-year-view'
import { CalendarAgendaView } from './agenda-view/calendar-agenda-view'

export function BusinessClientContainer() {
  const { selectedDate, selectedUserId, selectedVehicleId, events, view } = useCalendar()

  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      const eventStartDate = parseISO(event.startDate)
      const eventEndDate = parseISO(event.endDate)

      // Date filtering based on view
      let isInSelectedRange = false

      if (view === 'year') {
        const yearStart = new Date(selectedDate.getFullYear(), 0, 1)
        const yearEnd = new Date(selectedDate.getFullYear(), 11, 31, 23, 59, 59, 999)
        isInSelectedRange = eventStartDate <= yearEnd && eventEndDate >= yearStart
      } else if (view === 'month' || view === 'agenda') {
        const monthStart = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
        const monthEnd = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0, 23, 59, 59, 999)
        isInSelectedRange = eventStartDate <= monthEnd && eventEndDate >= monthStart
      } else if (view === 'week') {
        const dayOfWeek = selectedDate.getDay()
        const weekStart = new Date(selectedDate)
        weekStart.setDate(selectedDate.getDate() - dayOfWeek)
        weekStart.setHours(0, 0, 0, 0)
        const weekEnd = new Date(weekStart)
        weekEnd.setDate(weekStart.getDate() + 6)
        weekEnd.setHours(23, 59, 59, 999)
        isInSelectedRange = eventStartDate <= weekEnd && eventEndDate >= weekStart
      } else if (view === 'day') {
        const dayStart = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 0, 0, 0)
        const dayEnd = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 23, 59, 59)
        isInSelectedRange = eventStartDate <= dayEnd && eventEndDate >= dayStart
      }

      // User filtering
      const isUserMatch = selectedUserId === 'all' || event.user.id === selectedUserId

      // Vehicle filtering (specific to rental calendar)
      const isVehicleMatch = selectedVehicleId === 'all' || event.vehicleId === selectedVehicleId

      return isInSelectedRange && isUserMatch && isVehicleMatch
    })
  }, [selectedDate, selectedUserId, selectedVehicleId, events, view])

  const singleDayEvents = filteredEvents.filter(event => {
    const startDate = parseISO(event.startDate)
    const endDate = parseISO(event.endDate)
    return isSameDay(startDate, endDate)
  })

  const multiDayEvents = filteredEvents.filter(event => {
    const startDate = parseISO(event.startDate)
    const endDate = parseISO(event.endDate)
    return !isSameDay(startDate, endDate)
  })

  // For year view, we only care about the start date
  const eventStartDates = useMemo(() => {
    return filteredEvents.map(event => ({ ...event, endDate: event.startDate }))
  }, [filteredEvents])

  return (
    <div className="overflow-hidden rounded-xl border">
      <BusinessCalendarHeader events={filteredEvents} />

      <div>
        {view === 'day' && <CalendarDayView singleDayEvents={singleDayEvents} multiDayEvents={multiDayEvents} />}
        {view === 'month' && <CalendarMonthView singleDayEvents={singleDayEvents} multiDayEvents={multiDayEvents} />}
        {view === 'week' && <CalendarWeekView singleDayEvents={singleDayEvents} multiDayEvents={multiDayEvents} />}
        {view === 'year' && <CalendarYearView allEvents={eventStartDates} />}
        {view === 'agenda' && <CalendarAgendaView singleDayEvents={singleDayEvents} multiDayEvents={multiDayEvents} />}
      </div>
    </div>
  )
} 