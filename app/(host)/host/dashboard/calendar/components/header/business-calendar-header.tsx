'use client'

import { useState } from 'react'
import { Columns, Grid3x3, List, Plus, Grid2x2, CalendarRange, Shield } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useCalendar } from '../../contexts/calendar-context'
import { TodayButton } from './today-button'
import { DateNavigator } from './date-navigator'
import { VehicleSelect } from './vehicle-select'
import { BlockDateForm } from '../modals/block-date-form'
import type { IEvent } from '../../types/interfaces'

interface IProps {
  events: IEvent[]
}

export function BusinessCalendarHeader({ events }: IProps) {
  const { view, setView } = useCalendar()
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false)

  return (
    <div className="flex flex-col gap-4 border-b p-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-3">
        <TodayButton />
        <DateNavigator events={events} />
      </div>

      <div className="flex flex-col items-center gap-1.5 sm:flex-row sm:justify-between">
        <div className="flex w-full items-center gap-1.5">
          <div className="inline-flex first:rounded-r-none last:rounded-l-none [&:not(:first-child):not(:last-child)]:rounded-none">
            <Button 
              aria-label="View by day" 
              size="icon" 
              variant={view === 'day' ? 'default' : 'outline'} 
              className="rounded-r-none [&_svg]:size-5"
              onClick={() => setView('day')}
            >
              <List strokeWidth={1.8} />
            </Button>

            <Button
              aria-label="View by week"
              size="icon"
              variant={view === 'week' ? 'default' : 'outline'}
              className="-ml-px rounded-none [&_svg]:size-5"
              onClick={() => setView('week')}
            >
              <Columns strokeWidth={1.8} />
            </Button>

            <Button
              aria-label="View by month"
              size="icon"
              variant={view === 'month' ? 'default' : 'outline'}
              className="-ml-px rounded-none [&_svg]:size-5"
              onClick={() => setView('month')}
            >
              <Grid2x2 strokeWidth={1.8} />
            </Button>

            <Button
              aria-label="View by year"
              size="icon"
              variant={view === 'year' ? 'default' : 'outline'}
              className="-ml-px rounded-none [&_svg]:size-5"
              onClick={() => setView('year')}
            >
              <Grid3x3 strokeWidth={1.8} />
            </Button>

            <Button
              aria-label="View by agenda"
              size="icon"
              variant={view === 'agenda' ? 'default' : 'outline'}
              className="-ml-px rounded-l-none [&_svg]:size-5"
              onClick={() => setView('agenda')}
            >
              <CalendarRange strokeWidth={1.8} />
            </Button>
          </div>

          <VehicleSelect />
        </div>

        <div className="flex gap-2">
          <Dialog open={isBlockModalOpen} onOpenChange={setIsBlockModalOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full sm:w-auto">
                <Shield className="h-4 w-4" />
                Block Dates
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Block Vehicle Dates</DialogTitle>
              </DialogHeader>
              <BlockDateForm onSuccess={() => setIsBlockModalOpen(false)} />
            </DialogContent>
          </Dialog>

          <Button className="w-full sm:w-auto">
            <Plus />
            Add Booking
          </Button>
        </div>
      </div>
    </div>
  )
} 