import React from 'react'
import type { IEvent } from '../../types/interfaces'

interface IProps {
  allEvents: IEvent[]
}

export function CalendarYearView({ allEvents }: IProps) {
  return (
    <div className="p-8 text-center">
      <h2 className="text-xl font-semibold mb-4">Year View</h2>
      <p className="text-gray-600">Year view coming soon...</p>
      <p className="text-sm text-gray-500 mt-2">
        {allEvents.length} events
      </p>
    </div>
  )
} 