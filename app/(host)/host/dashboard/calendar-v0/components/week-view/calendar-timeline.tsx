
interface IProps {
  firstVisibleHour: number
  lastVisibleHour: number
}

export function CalendarTimeline({ firstVisibleHour, lastVisibleHour }: IProps) {
  const hours = Array.from(
    { length: lastVisibleHour - firstVisibleHour }, 
    (_, i) => i + firstVisibleHour
  )

  return (
    <div className="relative">
      {hours.map(hour => (
        <div 
          key={hour} 
          className="h-16 border-b border-gray-100 text-xs text-gray-500 px-2 py-1"
        >
          {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
        </div>
      ))}
    </div>
  )
} 