'use client'

import { createContext, useContext, useState, useEffect } from 'react'

import type { Dispatch, SetStateAction } from 'react'
import type { IBooking, IVehicle, ICalendarFilters, TBadgeVariant, TVisibleHours, TWorkingHours, TCalendarView } from '../types/calendar'

interface ICalendarContext {
  selectedDate: Date
  setSelectedDate: (date: Date | undefined) => void
  filters: ICalendarFilters
  setFilters: Dispatch<SetStateAction<ICalendarFilters>>
  badgeVariant: TBadgeVariant
  setBadgeVariant: (variant: TBadgeVariant) => void
  vehicles: IVehicle[]
  visibleHours: TVisibleHours
  setVisibleHours: Dispatch<SetStateAction<TVisibleHours>>
  workingHours: TWorkingHours
  setWorkingHours: Dispatch<SetStateAction<TWorkingHours>>
  bookings: IBooking[]
  setLocalBookings: Dispatch<SetStateAction<IBooking[]>>
  searchQuery: string
  setSearchQuery: (query: string) => void
  currentView: TCalendarView
  setCurrentView: (view: TCalendarView) => void
  isHydrated: boolean
}

const CalendarContext = createContext({} as ICalendarContext)

const VISIBLE_HOURS = { from: 7, to: 18 }

const WORKING_HOURS: TWorkingHours = {
  0: { from: 0, to: 0 }, // Sunday - closed
  1: { from: 8, to: 17 }, // Monday
  2: { from: 8, to: 17 }, // Tuesday
  3: { from: 8, to: 17 }, // Wednesday
  4: { from: 8, to: 17 }, // Thursday
  5: { from: 8, to: 17 }, // Friday
  6: { from: 8, to: 12 }, // Saturday - half day
}

const DEFAULT_FILTERS: ICalendarFilters = {
  vehicleId: "all",
  status: "all", 
  location: "all",
  eventType: "all"
}

// Create a consistent initial date that won't change between server and client
const getInitialDate = () => {
  const now = new Date()
  // Set to start of day to ensure consistency
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

export function CalendarProvider({ 
  children, 
  vehicles, 
  bookings 
}: { 
  children: React.ReactNode
  vehicles: IVehicle[]
  bookings: IBooking[] 
}) {
  const [badgeVariant, setBadgeVariant] = useState<TBadgeVariant>("colored")
  const [visibleHours, setVisibleHours] = useState<TVisibleHours>(VISIBLE_HOURS)
  const [workingHours, setWorkingHours] = useState<TWorkingHours>(WORKING_HOURS)
  const [selectedDate, setSelectedDate] = useState(getInitialDate())
  const [filters, setFilters] = useState<ICalendarFilters>(DEFAULT_FILTERS)
  const [searchQuery, setSearchQuery] = useState("")
  const [currentView, setCurrentView] = useState<TCalendarView>("month")
  const [isHydrated, setIsHydrated] = useState(false)

  // This localBookings doesn't need to exists in a real scenario.
  // It's used here just to simulate the update of the bookings.
  // In a real scenario, the bookings would be updated in the backend
  // and the request that fetches the bookings should be refetched
  const [localBookings, setLocalBookings] = useState<IBooking[]>(bookings)

  // Handle hydration
  useEffect(() => {
    setIsHydrated(true)
  }, [])

  const handleSelectDate = (date: Date | undefined) => {
    if (!date) return
    setSelectedDate(date)
  }

  return (
    <CalendarContext.Provider
      value={{
        selectedDate,
        setSelectedDate: handleSelectDate,
        filters,
        setFilters,
        badgeVariant,
        setBadgeVariant,
        vehicles,
        visibleHours,
        setVisibleHours,
        workingHours,
        setWorkingHours,
        // If you go to the refetch approach, you can remove the localBookings and pass the bookings directly
        bookings: localBookings,
        setLocalBookings,
        searchQuery,
        setSearchQuery,
        currentView,
        setCurrentView,
        isHydrated,
      }}
    >
      {children}
    </CalendarContext.Provider>
  )
}

export function useCalendar(): ICalendarContext {
  const context = useContext(CalendarContext)
  if (!context) throw new Error('useCalendar must be used within a CalendarProvider.')
  return context
} 