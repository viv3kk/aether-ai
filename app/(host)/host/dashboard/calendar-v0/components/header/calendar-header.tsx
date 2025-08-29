import { Plus, Car, MapPin, User, Calendar, List, Columns, Grid2x2, Grid3x3, CalendarRange } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import { TodayButton } from './today-button'
import { DateNavigator } from './date-navigator'
import { useCalendar } from '../calendar-context'

import type { IBooking, TCalendarView, TBookingStatus, TEventType } from '../../types/calendar'

interface IProps {
  view: TCalendarView
  bookings: IBooking[]
}

export function CalendarHeader({ view, bookings }: IProps) {
  const { filters, setFilters, vehicles, searchQuery, setSearchQuery, setCurrentView } = useCalendar()

  // Get unique locations
  const locations = Array.from(new Set(vehicles.map(v => v.location)))

  const handleViewChange = (newView: TCalendarView) => {
    setCurrentView(newView)
  }

  return (
    <div className="flex flex-col gap-4 border-b p-4 bg-white">
      {/* Top row - Navigation and New Reservation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <TodayButton />
          <DateNavigator view={view} bookings={bookings} />
        </div>

        <div className="flex items-center gap-3">
          {/* View Switcher */}
          <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-1">
            <Button
              variant={view === "day" ? "default" : "ghost"}
              size="sm"
              onClick={() => handleViewChange("day")}
              className="h-8 px-3"
            >
              <List className="mr-1 h-4 w-4" />
              Day
            </Button>
            <Button
              variant={view === "week" ? "default" : "ghost"}
              size="sm"
              onClick={() => handleViewChange("week")}
              className="h-8 px-3"
            >
              <Columns className="mr-1 h-4 w-4" />
              Week
            </Button>
            <Button
              variant={view === "month" ? "default" : "ghost"}
              size="sm"
              onClick={() => handleViewChange("month")}
              className="h-8 px-3"
            >
              <Grid2x2 className="mr-1 h-4 w-4" />
              Month
            </Button>
            <Button
              variant={view === "year" ? "default" : "ghost"}
              size="sm"
              onClick={() => handleViewChange("year")}
              className="h-8 px-3"
            >
              <Grid3x3 className="mr-1 h-4 w-4" />
              Year
            </Button>
            <Button
              variant={view === "agenda" ? "default" : "ghost"}
              size="sm"
              onClick={() => handleViewChange("agenda")}
              className="h-8 px-3"
            >
              <CalendarRange className="mr-1 h-4 w-4" />
              Agenda
            </Button>
          </div>

          <Button className="bg-blue-600 hover:bg-blue-700 text-white">
            <Plus className="mr-2 h-4 w-4" />
            New Reservation
          </Button>
        </div>
      </div>

      {/* Filters row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-3">
          {/* Vehicle Filter */}
          <div className="flex items-center gap-2">
            <Car className="h-4 w-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Vehicle</span>
            <select 
              value={filters.vehicleId} 
              onChange={(e) => setFilters(prev => ({ ...prev, vehicleId: e.target.value }))}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm w-40 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Select vehicle"
            >
              <option value="all">All Vehicles</option>
              {vehicles.map(vehicle => (
                <option key={vehicle.id} value={vehicle.id}>
                  {vehicle.name}
                </option>
              ))}
            </select>
          </div>

          {/* Booking Status Filter */}
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Booking Status</span>
            <select 
              value={filters.status} 
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value as TBookingStatus | "all" }))}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm w-40 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Select booking status"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {/* Location Filter */}
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Location</span>
            <select 
              value={filters.location} 
              onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm w-40 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Select location"
            >
              <option value="all">All Locations</option>
              {locations.map(location => (
                <option key={location} value={location}>
                  {location}
                </option>
              ))}
            </select>
          </div>

          {/* Host Account - placeholder for future multi-host support */}
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Host Account</span>
            <select 
              value="all" 
              onChange={() => {}}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm w-40 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Select host account"
            >
              <option value="all">All Hosts</option>
            </select>
          </div>

          {/* Calendar Type Filter */}
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Calendar Type</span>
            <select 
              value={filters.eventType} 
              onChange={(e) => setFilters(prev => ({ ...prev, eventType: e.target.value as TEventType | "all" }))}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm w-40 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Select calendar type"
            >
              <option value="all">All Events</option>
              <option value="booking">Bookings</option>
              <option value="maintenance">Maintenance</option>
              <option value="blocked">Blocked</option>
            </select>
          </div>
        </div>
      </div>

      {/* Search bar */}
      <div className="w-full">
        <Input
          placeholder="Search by renter name, booking ID, license plate..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full focus:ring-2 focus:ring-blue-500"
        />
      </div>
    </div>
  )
} 