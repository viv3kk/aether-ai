'use client'

import { useState } from 'react'
import { X, Shield, Wrench } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useBusinessCalendar } from '@/lib/hooks/use-business-calendar'
import { cn } from '@/lib/utils'
import type { IEvent } from '../../types/interfaces'

interface EnhancedEventBadgeProps {
  event: IEvent
  className?: string
}

export function EnhancedEventBadge({ event, className }: EnhancedEventBadgeProps) {
  const { unblockVehicleDates, isUnblockingDates } = useBusinessCalendar()
  const [showDetails, setShowDetails] = useState(false)

  const isBlockedEvent = event.eventType === 'blocked' || event.eventType === 'maintenance'

  const handleUnblock = async () => {
    if (!event.vehicleId) return
    
    try {
      await unblockVehicleDates(event.vehicleId, event.id.toString())
      setShowDetails(false)
    } catch (error) {
      console.error('Failed to unblock dates:', error)
    }
  }

  const getEventIcon = () => {
    switch (event.eventType) {
      case 'maintenance': return <Wrench className="h-3 w-3" />
      case 'blocked': return <Shield className="h-3 w-3" />
      default: return null
    }
  }

  const getEventTypeLabel = () => {
    switch (event.eventType) {
      case 'maintenance': return 'Maintenance'
      case 'blocked': return 'Blocked'
      case 'booking': return 'Booking'
      default: return 'Event'
    }
  }

  return (
    <>
      <Badge
        variant="secondary"
        className={cn(
          "cursor-pointer hover:opacity-80 transition-opacity",
          {
            'bg-red-100 text-red-800 border-red-200': event.color === 'red',
            'bg-orange-100 text-orange-800 border-orange-200': event.color === 'orange',
            'bg-gray-100 text-gray-800 border-gray-200': event.color === 'gray',
            'bg-blue-100 text-blue-800 border-blue-200': event.color === 'blue',
            'bg-green-100 text-green-800 border-green-200': event.color === 'green',
            'bg-purple-100 text-purple-800 border-purple-200': event.color === 'purple',
            'bg-yellow-100 text-yellow-800 border-yellow-200': event.color === 'yellow',
          },
          className
        )}
        onClick={() => setShowDetails(true)}
      >
        <div className="flex items-center gap-1">
          {getEventIcon()}
          <span className="text-xs truncate">{event.title}</span>
        </div>
      </Badge>

      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {getEventIcon()}
              {getEventTypeLabel()} Details
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-sm text-gray-900">{event.title}</h4>
              <p className="text-sm text-gray-600 mt-1">{event.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-900">Start:</span>
                <p className="text-gray-600">
                  {new Date(event.startDate).toLocaleString()}
                </p>
              </div>
              <div>
                <span className="font-medium text-gray-900">End:</span>
                <p className="text-gray-600">
                  {new Date(event.endDate).toLocaleString()}
                </p>
              </div>
            </div>

            {event.vehicle && (
              <div>
                <span className="font-medium text-gray-900 text-sm">Vehicle:</span>
                <p className="text-gray-600 text-sm">
                  {event.vehicle.make} {event.vehicle.model} ({event.vehicle.year})
                </p>
              </div>
            )}

            {isBlockedEvent && (
              <div className="pt-4 border-t">
                <Button
                  variant="destructive"
                  size="sm"
                  className="w-full"
                  onClick={handleUnblock}
                  disabled={isUnblockingDates}
                >
                  <X className="h-4 w-4 mr-1" />
                  {isUnblockingDates ? 'Removing...' : 'Remove Block'}
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
} 