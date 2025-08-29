'use client'

import { useState, useEffect } from 'react'
import { Calendar, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { 
  ResponsiveModal, 
  ResponsiveModalContent, 
  ResponsiveModalHeader, 
  ResponsiveModalTitle 
} from '@/components/ui/responsive-modal'
import { format } from 'date-fns'
import type { ScheduleMessageDTO } from '@/lib/services/api/models/templates.models'

interface RescheduleModalProps {
  message: ScheduleMessageDTO | null
  isOpen: boolean
  onClose: () => void
  onReschedule: (messageId: string, newSendTime: Date) => void
  isPending?: boolean
}

export function RescheduleModal({ 
  message, 
  isOpen, 
  onClose, 
  onReschedule,
  isPending = false 
}: RescheduleModalProps) {
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')

  // Initialize with current message time when modal opens
  useEffect(() => {
    if (isOpen && message) {
      const messageDate = new Date(message.sendTime * 1000)
      setSelectedDate(format(messageDate, 'yyyy-MM-dd'))
      setSelectedTime(format(messageDate, 'HH:mm'))
    }
  }, [isOpen, message])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!message || !selectedDate || !selectedTime) return
    
    const newDateTime = new Date(`${selectedDate}T${selectedTime}`)
    onReschedule(message.id, newDateTime)
  }

  const handleClose = () => {
    setSelectedDate('')
    setSelectedTime('')
    onClose()
  }

  if (!message) return null

  const currentSendTime = format(new Date(message.sendTime * 1000), 'MMM dd, yyyy h:mm a')

  return (
    <ResponsiveModal open={isOpen} onOpenChange={handleClose}>
      <ResponsiveModalContent>
        <ResponsiveModalHeader>
          <ResponsiveModalTitle>Reschedule Message</ResponsiveModalTitle>
        </ResponsiveModalHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 p-6">
          {/* Current Schedule Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="text-sm font-medium text-gray-900 mb-2">Current Schedule</h4>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Clock className="h-4 w-4" />
              <span>{currentSendTime}</span>
            </div>
            <div className="mt-2 text-sm text-gray-500">
              To: {message.renterDetails.name} • {message.vehicleDetails.make} {message.vehicleDetails.model}
            </div>
          </div>

          {/* New Schedule */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-gray-900">New Schedule</h4>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date" className="text-sm">
                  Date
                </Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="date"
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="time" className="text-sm">
                  Time
                </Label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="time"
                    type="time"
                    value={selectedTime}
                    onChange={(e) => setSelectedTime(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending || !selectedDate || !selectedTime}
            >
              {isPending ? 'Rescheduling...' : 'Reschedule Message'}
            </Button>
          </div>
        </form>
      </ResponsiveModalContent>
    </ResponsiveModal>
  )
} 