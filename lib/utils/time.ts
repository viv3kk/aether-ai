/**
 * Time utility functions for consistent timestamp handling
 * Backend expects epoch seconds, frontend works with milliseconds
 */

import { format } from 'date-fns'

/**
 * Convert a Date object to epoch seconds (for backend APIs)
 * @param date Date object to convert
 * @returns Epoch timestamp in seconds
 */
export function dateToEpochSeconds(date: Date): number {
  return Math.floor(date.getTime() / 1000)
}

/**
 * Convert epoch seconds to Date object (from backend APIs)
 * @param epochSeconds Epoch timestamp in seconds
 * @returns Date object
 */
export function epochSecondsToDate(epochSeconds: number): Date {
  return new Date(epochSeconds * 1000)
}

/**
 * Get current time as epoch seconds
 * @returns Current timestamp in epoch seconds
 */
export function nowAsEpochSeconds(): number {
  return Math.floor(Date.now() / 1000)
}

/**
 * Create a date range string in epoch seconds format for API calls
 * @param startDate Start date
 * @param endDate End date
 * @returns Date range string in format "startEpoch-endEpoch"
 */
export function createDateRangeEpoch(startDate: Date, endDate: Date): string {
  const startEpoch = dateToEpochSeconds(startDate)
  const endEpoch = dateToEpochSeconds(endDate)
  return `${startEpoch}-${endEpoch}`
}

/**
 * Parse a date range string from epoch seconds format
 * @param dateRangeString Date range in format "startEpoch-endEpoch"
 * @returns Object with fromEpoch and toEpoch numbers, or undefined if invalid
 */
export function parseDateRangeEpoch(dateRangeString: string | null): { fromEpoch: number; toEpoch: number } | undefined {
  if (!dateRangeString) return undefined
  
  const parts = dateRangeString.split('-')
  if (parts.length !== 2) return undefined
  
  const fromEpoch = parseInt(parts[0], 10)
  const toEpoch = parseInt(parts[1], 10)
  
  if (isNaN(fromEpoch) || isNaN(toEpoch)) return undefined
  
  return { fromEpoch, toEpoch }
}

/**
 * Add days to current date and return as epoch seconds
 * @param days Number of days to add (can be negative)
 * @returns Epoch timestamp in seconds
 */
export function addDaysToNowAsEpoch(days: number): number {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return dateToEpochSeconds(date)
}

/**
 * Format a date from epoch seconds to a readable string
 * @param epochSeconds Epoch timestamp in seconds (can be string or number)
 * @param formatPattern Date format pattern (default: 'MMM dd, yyyy')
 * @returns Formatted date string
 */
export function formatEpochSeconds(epochSeconds: string | number, formatPattern: string = 'MMM dd, yyyy'): string {
  const epochNumber = typeof epochSeconds === 'string' ? parseInt(epochSeconds, 10) : epochSeconds
  if (isNaN(epochNumber)) {
    return 'Invalid Date'
  }
  const date = epochSecondsToDate(epochNumber)
  return format(date, formatPattern)
}

/**
 * Format a date range from epoch seconds
 * @param startEpoch Start date in epoch seconds
 * @param endEpoch End date in epoch seconds
 * @param formatPattern Date format pattern (default: 'MMM dd, yyyy')
 * @param separator Separator between dates (default: ' — ')
 * @returns Formatted date range string
 */
export function formatEpochDateRange(
  startEpoch: string | number, 
  endEpoch: string | number, 
  formatPattern: string = 'MMM dd, yyyy',
  separator: string = ' — '
): string {
  const startFormatted = formatEpochSeconds(startEpoch, formatPattern)
  const endFormatted = formatEpochSeconds(endEpoch, formatPattern)
  return `${startFormatted}${separator}${endFormatted}`
}

/**
 * Calculate duration in days between two epoch second timestamps
 * @param startEpoch Start date in epoch seconds
 * @param endEpoch End date in epoch seconds
 * @returns Duration in days
 */
export function calculateDurationDays(startEpoch: string | number, endEpoch: string | number): number {
  const startNumber = typeof startEpoch === 'string' ? parseInt(startEpoch, 10) : startEpoch
  const endNumber = typeof endEpoch === 'string' ? parseInt(endEpoch, 10) : endEpoch
  
  if (isNaN(startNumber) || isNaN(endNumber)) {
    return 0
  }
  
  const startDate = epochSecondsToDate(startNumber)
  const endDate = epochSecondsToDate(endNumber)
  const diffTime = Math.abs(endDate.getTime() - startDate.getTime())
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
} 

export function formatChatTimestamp(createdAt: string | number | undefined): string {
  if (!createdAt) return 'Unknown time'
  const date = new Date(Number(createdAt) * 1000)
  const dateStr = date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
  const timeStr = date.toLocaleString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  })
  return `${dateStr} @ ${timeStr}`
} 

 // Custom date formatting function for the new format
 export const formatBookingDateRange = (
  startEpoch: string | number,
  endEpoch: string | number
): string => {
  const start = new Date(Number(startEpoch) * 1000)
  const end = new Date(Number(endEpoch) * 1000)

  const sameMonth = format(start, 'MMM') === format(end, 'MMM')

  if (sameMonth) {
    // Output: May 15–24, 2025
    return `${format(start, 'MMM d')}–${format(end, 'd, yyyy')}`
  } else {
    // Fallback if crossing months: May 28 – Jun 3, 2025
    return `${format(start, 'MMM d')} – ${format(end, 'MMM d, yyyy')}`
  }
}