import { Button } from '@/components/ui/button'
import { useCalendar } from '../calendar-context'

export function TodayButton() {
  const { setSelectedDate, isHydrated } = useCalendar()

  const handleTodayClick = () => {
    if (isHydrated) {
      // Only set to actual current date after hydration
      const now = new Date()
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      setSelectedDate(today)
    }
  }

  return (
    <Button 
      variant="outline" 
      size="sm" 
      onClick={handleTodayClick}
      className="text-sm font-medium"
      disabled={!isHydrated}
    >
      Today
    </Button>
  )
} 