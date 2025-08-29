import React from 'react'
import type { IEvent } from '../../types/interfaces'

interface IProps {
  singleDayEvents: IEvent[]
  multiDayEvents: IEvent[]
}

export function CalendarAgendaView({ singleDayEvents, multiDayEvents }: IProps) {
  return (
    <div className="p-8 text-center">
      <h2 className="text-xl font-semibold mb-4">Agenda View</h2>
      <p className="text-gray-600">Agenda view coming soon...</p>
      <p className="text-sm text-gray-500 mt-2">
        {singleDayEvents.length} single-day events, {multiDayEvents.length} multi-day events
      </p>
    </div>
  )
} 