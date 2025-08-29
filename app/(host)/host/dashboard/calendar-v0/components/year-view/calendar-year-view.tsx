import { useMemo } from 'react'
import { format } from 'date-fns'

import { useCalendar } from '../calendar-context'
import { MonthMiniGrid } from './month-mini-grid'
import { getYearMonths } from '../../utils/calendar-helpers'

import type { IBooking } from '../../types/calendar'

interface IProps {
  allBookings: IBooking[]
}

export function CalendarYearView({ allBookings }: IProps) {
  const { selectedDate } = useCalendar()

  const yearMonths = useMemo(() => getYearMonths(selectedDate), [selectedDate])

  return (
    <div className="p-6">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-gray-900">
          {format(selectedDate, 'yyyy')}
        </h2>
      </div>

      <div className="grid grid-cols-3 lg:grid-cols-4 gap-6">
        {yearMonths.map(monthDate => (
          <MonthMiniGrid
            key={monthDate.toISOString()}
            monthDate={monthDate}
            bookings={allBookings}
          />
        ))}
      </div>
    </div>
  )
} 