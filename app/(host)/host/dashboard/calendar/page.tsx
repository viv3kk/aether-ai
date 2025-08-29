import { BusinessCalendarProvider } from './components/business-calendar-provider'

export default function CalendarPage() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Vehicle Calendar</h1>
        <p className="text-muted-foreground">Manage your vehicle bookings, maintenance, and availability</p>
      </div>

      <BusinessCalendarProvider />
    </div>
  )
} 