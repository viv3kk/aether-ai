'use client'

import { CalendarProvider } from './components/calendar-context'
import { ClientContainer } from './components/client-container'
import { getBookings, getVehicles } from './mocks/calendar-data'

export default function CalendarPage() {
  const vehicles = getVehicles()
  const bookings = getBookings()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
        <p className="mt-1 text-sm text-gray-500">Manage your availability and bookings</p>
      </div>
      
      <CalendarProvider vehicles={vehicles} bookings={bookings}>
        <ClientContainer />
      </CalendarProvider>
    </div>
  )
} 