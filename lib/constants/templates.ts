import type { TemplateCategory, TemplateUseCase, TimingEvent, TimeUnit } from '@/lib/services/api/models/templates.models'
import type { LucideIcon } from 'lucide-react'
import { 
  Car, 
  Check, 
  AlertTriangle, 
  MessageSquare,
  Plane,
  Key,
  Truck,
} from 'lucide-react'

/**
 * Template Category Configuration
 * Type-safe mapping with display names and icons
 */
export const TEMPLATE_CATEGORIES: Array<{
  value: TemplateCategory
  label: string
  icon: LucideIcon
}> = [
  { value: 'CUSTOM', label: 'Custom', icon: MessageSquare },
  { value: 'TRIP_START', label: 'Trip Start', icon: Car },
  { value: 'TRIP_END', label: 'Trip End', icon: Car },
  { value: 'CHECK_IN', label: 'Check In', icon: Check },
  { value: 'CHECK_OUT', label: 'Check Out', icon: Check },
  { value: 'REMINDER', label: 'Reminder', icon: AlertTriangle },
  { value: 'INVOICE', label: 'Invoice', icon: AlertTriangle }
] as const

/**
 * Template Use Case Configuration
 * Type-safe mapping with display names and icons
 */
export const TEMPLATE_USE_CASES: Array<{
  value: TemplateUseCase
  label: string
  icon: LucideIcon
}> = [
  { value: 'STANDARD', label: 'Standard Trip', icon: Car },
  { value: 'TRIP_REMOE_UNLOCK', label: 'Trip Remote Unlock', icon: Key },
  { value: 'AIRTPORT_DELIVERY', label: 'Airport Delivery', icon: Plane },
  { value: 'CUSTOM_DELIVERY', label: 'Custom Delivery', icon: Truck },
  { value: 'KEY_HANDOFF_INSTRUCTIONS', label: 'Key Handoff Instructions', icon: Key },
  { value: 'EARLY_RETURN', label: 'Early Return', icon: Car },
  { value: 'TRIP_END', label: 'Trip End', icon: Car },
  { value: 'OTHER', label: 'Other', icon: MessageSquare }
] as const

/**
 * Timing Event Configuration
 * Type-safe mapping with display names
 */
export const TIMING_EVENTS: Array<{
  value: TimingEvent
  label: string
}> = [
  { value: 'BEFORE_TRIP_START', label: 'Before Trip Start' },
  { value: 'BEFORE_TRIP_END', label: 'Before Trip End' },
  { value: 'AFTER_TRIP_START', label: 'After Trip Start' },
  { value: 'AFTER_TRIP_END', label: 'After Trip End' }
] as const

/**
 * Time Unit Configuration
 * Type-safe mapping with display names
 */
export const TIME_UNITS: Array<{
  value: TimeUnit
  label: string
}> = [
  { value: 'MINUTES', label: 'Minutes' },
  { value: 'HOURS', label: 'Hours' },
  { value: 'DAYS', label: 'Days' }
] as const

/**
 * Filter Options with "All" option for UI
 * Performance optimized with memoization-ready structure
 */
export const FILTER_OPTIONS = {
  categories: [
    { value: 'all', label: 'All Categories' },
    ...TEMPLATE_CATEGORIES
  ],
  timingEvents: [
    { value: 'all', label: 'All Timing' },
    ...TIMING_EVENTS
  ]
} as const

/**
 * Performance-optimized lookup maps
 * O(1) access time for filtering and searching
 */
export const CATEGORY_LOOKUP = new Map(
  TEMPLATE_CATEGORIES.map(cat => [cat.value, cat])
)

export const USE_CASE_LOOKUP = new Map(
  TEMPLATE_USE_CASES.map(useCase => [useCase.value, useCase])
)

export const TIMING_EVENT_LOOKUP = new Map(
  TIMING_EVENTS.map(event => [event.value, event])
)

export const TIME_UNIT_LOOKUP = new Map(
  TIME_UNITS.map(unit => [unit.value, unit])
)

/**
 * Helper functions for type-safe access
 */
export function getCategoryDisplayName(category: TemplateCategory): string {
  return CATEGORY_LOOKUP.get(category)?.label || category
}

export function getCategoryIcon(category: TemplateCategory): LucideIcon {
  return CATEGORY_LOOKUP.get(category)?.icon || MessageSquare
}

export function getUseCaseDisplayName(useCase: TemplateUseCase): string {
  return USE_CASE_LOOKUP.get(useCase)?.label || useCase
}

export function getUseCaseIcon(useCase: TemplateUseCase): LucideIcon {
  return USE_CASE_LOOKUP.get(useCase)?.icon || MessageSquare
}

export function getTimingEventDisplayName(event: TimingEvent): string {
  return TIMING_EVENT_LOOKUP.get(event)?.label || event
}

export function getTimeUnitDisplayName(unit: TimeUnit): string {
  return TIME_UNIT_LOOKUP.get(unit)?.label || unit
}

/**
 * Type-safe filter validation
 */
export function isValidCategory(value: string): value is TemplateCategory {
  return CATEGORY_LOOKUP.has(value as TemplateCategory)
}

export function isValidTimingEvent(value: string): value is TimingEvent {
  return TIMING_EVENT_LOOKUP.has(value as TimingEvent)
} 