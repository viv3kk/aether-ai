import React from 'react'
import type { IEvent } from '../../types/interfaces'

interface IProps {
  singleDayEvents: IEvent[]
  multiDayEvents: IEvent[]
}

export function CalendarWeekView({ singleDayEvents, multiDayEvents }: IProps) {
  return (
    <div className="p-8 text-center">
      <h2 className="text-xl font-semibold mb-4">Week View</h2>
      <p className="text-gray-600">Week view coming soon...</p>
      <p className="text-sm text-gray-500 mt-2">
        {singleDayEvents.length} single-day events, {multiDayEvents.length} multi-day events
      </p>
    </div>
  )
} 