import React from 'react'
import { endOfDay, format, isSameDay, parseISO, startOfDay } from 'date-fns'
import { cn } from '@/lib/utils'

import { EnhancedEventBadge } from '../event/enhanced-event-badge'

import type { IEvent } from '../../types/interfaces'

const eventBadgeVariants = {
  // Colored variants
  blue: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-300',
  green: 'border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-950 dark:text-green-300',
  red: 'border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300',
  yellow: 'border-yellow-200 bg-yellow-50 text-yellow-700 dark:border-yellow-800 dark:bg-yellow-950 dark:text-yellow-300',
  purple: 'border-purple-200 bg-purple-50 text-purple-700 dark:border-purple-800 dark:bg-purple-950 dark:text-purple-300',
  orange: 'border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-800 dark:bg-orange-950 dark:text-orange-300',
  gray: 'border-neutral-200 bg-neutral-50 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300',
}

const positionVariants = {
  first: 'relative z-10 mr-0 w-[calc(100%_-_3px)] rounded-r-none border-r-0',
  middle: 'relative z-10 mx-0 w-[calc(100%_+_1px)] rounded-none border-x-0',
  last: 'ml-0 rounded-l-none border-l-0',
  none: '',
}

interface IProps {
  event: IEvent
  cellDate: Date
  className?: string
}

export function MonthEventBadge({ event, cellDate, className }: IProps) {

  const itemStart = startOfDay(parseISO(event.startDate))
  const itemEnd = endOfDay(parseISO(event.endDate))

  if (cellDate < itemStart || cellDate > itemEnd) return null

  let position: 'first' | 'middle' | 'last' | 'none'

  if (isSameDay(itemStart, itemEnd)) {
    position = 'none'
  } else if (isSameDay(cellDate, itemStart)) {
    position = 'first'
  } else if (isSameDay(cellDate, itemEnd)) {
    position = 'last'
  } else {
    position = 'middle'
  }


  const colorClass = eventBadgeVariants[event.color] || eventBadgeVariants.blue
  const positionClass = positionVariants[position]

  // For multi-day events, we need to handle the positioning properly
  if (position === 'middle' || position === 'last') {
    // For middle and last segments, show a simple colored bar without text
    return (
      <div 
        className={cn(
          'mx-1 flex size-auto h-6.5 select-none items-center justify-between gap-1.5 truncate whitespace-nowrap rounded-md border px-2 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
          colorClass,
          positionClass,
          className
        )}
      >
        {position === 'last' && (
          <span className="text-xs">{format(parseISO(event.endDate), 'h:mm a')}</span>
        )}
      </div>
    )
  }

  // For first segment and single-day events, use the enhanced badge with full functionality
  return (
    <div className={cn('mx-1', positionClass, className)}>
      <EnhancedEventBadge 
        event={event} 
        className={cn(
          'w-full h-6.5 flex items-center justify-between gap-1.5 truncate whitespace-nowrap rounded-md border px-2 text-xs',
          colorClass,
          // Override border radius for first segment of multi-day events
          position === 'first' && 'rounded-r-none border-r-0'
        )}
      />
    </div>
  )
} 