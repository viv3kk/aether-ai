'use client'

import { useMemo, useEffect } from 'react'
import { startOfMonth, endOfMonth, addMonths } from 'date-fns'
import { useBusinessCalendar } from '@/lib/hooks/use-business-calendar'
import { CalendarProvider } from '../contexts/calendar-context'
import type { IEvent, IUser, IVehicle } from '../types/interfaces'
import type { TEventColor, TBookingStatus, TEventType } from '../types'
import type { BusinessVehicleCalendarResponse } from '@/lib/services/api/models/vehicle.models'
import { BusinessClientContainer } from './business-client-container'
import { epochSecondsToDate } from '@/lib/utils/time'

// Transform API data to calendar format
function transformApiToCalendarData(apiData: BusinessVehicleCalendarResponse) {
  console.log('🔧 Raw API Data for debugging:', JSON.stringify(apiData, null, 2))
  
  const events: IEvent[] = []
  const vehicles: IVehicle[] = []
  const users: IUser[] = []
  
  // Create a default system user for blocked dates
  const systemUser: IUser = {
    id: 'system',
    name: 'System',
    picturePath: null
  }
  users.push(systemUser)

  apiData.forEach((vehicle, index) => {
    console.log(`🚗 Processing vehicle: ${vehicle.make} ${vehicle.model} (ID: ${vehicle.id})`)
    
    // Transform vehicle data
    const calendarVehicle: IVehicle = {
      id: vehicle.id,
      name: `${vehicle.make} ${vehicle.model}`,
      make: vehicle.make,
      model: vehicle.model,
      year: vehicle.modelYear,
      licensePlate: `${vehicle.make}-${vehicle.modelYear}`, // Fallback since not provided
      color: getVehicleColor(index), // Assign colors cyclically
      location: 'Business Location' // Default since not provided
    }
    vehicles.push(calendarVehicle)

    // Transform blocked dates to calendar events
    if (vehicle.blockedDates) {
      console.log(`📅 Found ${vehicle.blockedDates.length} blocked dates:`)
      
      vehicle.blockedDates.forEach((blockedDate, blockIndex) => {
        console.log(`📝 Block ${blockIndex + 1}:`, {
          id: blockedDate.id,
          reason: blockedDate.blockReason,
          rawFrom: blockedDate.dateRange.from,
          rawTo: blockedDate.dateRange.to,
          fromType: typeof blockedDate.dateRange.from,
          toType: typeof blockedDate.dateRange.to
        })
        
        const eventColor = getBlockReasonColor(blockedDate.blockReason)
        const eventType = getEventType(blockedDate.blockReason)
        
        // Ensure dates are valid ISO strings
        const startDate = ensureISOString(blockedDate.dateRange.from)
        const endDate = ensureISOString(blockedDate.dateRange.to)
        
        console.log(`🗓️ Converted dates:`, {
          startDate,
          endDate,
          startReadable: new Date(startDate).toLocaleString(),
          endReadable: new Date(endDate).toLocaleString(),
          // Add timezone debugging
          startUTC: new Date(startDate).toUTCString(),
          endUTC: new Date(endDate).toUTCString(),
          rawTimestampStart: blockedDate.dateRange.from,
          rawTimestampEnd: blockedDate.dateRange.to,
          // Manual conversion check
          manualStartDate: epochSecondsToDate(Number(blockedDate.dateRange.from)).toLocaleString(),
          manualEndDate: epochSecondsToDate(Number(blockedDate.dateRange.to)).toLocaleString()
        })
        
        const event: IEvent = {
          id: generateNumericId(blockedDate.id), // Convert string ID to number safely
          startDate: startDate,
          endDate: endDate,
          title: `${vehicle.make} ${vehicle.model} - ${blockedDate.blockReason}`,
          color: eventColor,
          description: blockedDate.blockReasonData?.reason || `Vehicle blocked for ${blockedDate.blockReason}`,
          user: systemUser,
          vehicleId: vehicle.id,
          vehicle: calendarVehicle,
          renterName: 'System Block',
          renterEmail: 'system@business.com',
          status: 'confirmed' as TBookingStatus,
          eventType: eventType,
          amount: 0
        }
        events.push(event)
        console.log(`✅ Created event for ${vehicle.make} ${vehicle.model}:`, event.title)
      })
    } else {
      console.log(`❌ No blocked dates for vehicle ${vehicle.id}`)
    }
  })

  console.log(`🎯 Calendar loaded: ${events.length} events, ${vehicles.length} vehicles`)
  return { events, vehicles, users }
}

// Helper function to ensure date is a valid ISO string
function ensureISOString(dateInput: string | Date | number): string {
  try {
    // If it's a number (Unix timestamp), assume it's in seconds from backend
    if (typeof dateInput === 'number') {
      return epochSecondsToDate(dateInput).toISOString()
    }
    
    // If it's already a string that looks like ISO, validate and return it
    if (typeof dateInput === 'string') {
      // First check if it's a string representation of a number (Unix timestamp)
      const numericValue = Number(dateInput)
      if (!isNaN(numericValue)) {
        return epochSecondsToDate(numericValue).toISOString()
      }
      
      // Otherwise treat as a date string
      const date = new Date(dateInput)
      if (isNaN(date.getTime())) {
        throw new Error('Invalid date string')
      }
      return date.toISOString()
    }
    
    // If it's a Date object, convert to ISO string
    if (dateInput instanceof Date) {
      return dateInput.toISOString()
    }
    
    // Fallback - try to parse and convert
    return new Date(dateInput).toISOString()
  } catch (error) {
    console.error('Date parsing error for:', dateInput, error)
    // Fallback to current time if date parsing fails
    return new Date().toISOString()
  }
}

// Helper function to generate numeric ID from string ID
function generateNumericId(stringId: string): number {
  // Use a simple hash function to convert string to number
  let hash = 0
  for (let i = 0; i < stringId.length; i++) {
    const char = stringId.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32-bit integer
  }
  return Math.abs(hash)
}

function getBlockReasonColor(reason: string): TEventColor {
  switch (reason) {
    case 'HOST': return 'red'
    case 'MAINTENANCE': return 'orange' 
    case 'SYSTEM': return 'gray'
    default: return 'red'
  }
}

function getEventType(reason: string): TEventType {
  switch (reason) {
    case 'MAINTENANCE': return 'maintenance'
    case 'HOST':
    case 'SYSTEM': return 'blocked'
    default: return 'blocked'
  }
}

function getVehicleColor(index: number): string {
  const colors = ['Blue', 'Red', 'Green', 'Yellow', 'Purple', 'Orange', 'Gray', 'Black', 'White', 'Silver']
  return colors[index % colors.length]
}

export function BusinessCalendarProvider({ children }: { children?: React.ReactNode }) {
  const { useCalendarData, generateDateRangeEpoch } = useBusinessCalendar()
  
  // Get current month and next 2 months for initial data
  const startDate = startOfMonth(new Date())
  const endDate = endOfMonth(addMonths(new Date(), 2))
  const dateRangeEpoch = generateDateRangeEpoch(startDate, endDate)
  
  const { data: apiData, isLoading, error, refetch } = useCalendarData(dateRangeEpoch)
  
  // Transform API data to calendar format
  const calendarData = useMemo(() => {
    if (!apiData) {
      return {
        events: [],
        vehicles: [],
        users: []
      }
    }
    
    try {
      const result = transformApiToCalendarData(apiData)
      return result
    } catch (error) {
      console.error('❌ Error transforming calendar data:', error)
      // Return empty data on transformation error
      return {
        events: [],
        vehicles: [],
        users: []
      }
    }
  }, [apiData])

  // Auto-refresh every 5 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      refetch()
    }, 5 * 60 * 1000) // 5 minutes

    return () => clearInterval(interval)
  }, [refetch])

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Vehicle Calendar</h1>
          <p className="text-muted-foreground">Loading your vehicle bookings and availability...</p>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Vehicle Calendar</h1>
          <p className="text-muted-foreground">Error loading calendar data</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="text-red-800 font-medium">Failed to load calendar</h3>
          <p className="text-red-600 text-sm mt-1">{error.message}</p>
          <button 
            onClick={() => refetch()}
            className="mt-3 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <CalendarProvider 
      users={calendarData.users}
      vehicles={calendarData.vehicles}
      events={calendarData.events}
    >
      {children || <BusinessClientContainer />}
    </CalendarProvider>
  )
} 