import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

import { useCalendar } from '../calendar-context'
import { rangeText, navigateDate, getBookingsCount } from '../../utils/calendar-helpers'

import type { IBooking, TCalendarView } from '../../types/calendar'

interface IProps {
  view: TCalendarView
  bookings: IBooking[]
}

export function DateNavigator({ view, bookings }: IProps) {
  const { selectedDate, setSelectedDate, isHydrated } = useCalendar()

  const handlePrevious = () => {
    const newDate = navigateDate(selectedDate, view, 'previous')
    setSelectedDate(newDate)
  }

  const handleNext = () => {
    const newDate = navigateDate(selectedDate, view, 'next')
    setSelectedDate(newDate)
  }

  const bookingsCount = isHydrated ? getBookingsCount(bookings, selectedDate, view) : 0

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={handlePrevious}
        className="h-8 w-8 p-0"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      <div className="flex items-center gap-2 min-w-0">
        <h2 className="text-lg font-semibold text-gray-900 truncate">
          {rangeText(view, selectedDate)}
        </h2>
        {isHydrated && bookingsCount > 0 && (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            {bookingsCount} {bookingsCount === 1 ? 'booking' : 'bookings'}
          </span>
        )}
      </div>

      <Button
        variant="outline"
        size="sm"
        onClick={handleNext}
        className="h-8 w-8 p-0"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  )
} 