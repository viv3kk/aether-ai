'use client'

import { 
  User, 
  Clock, 
  MessageSquare, 

} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { 
  ResponsiveModal, 
  ResponsiveModalContent, 
  ResponsiveModalHeader, 
  ResponsiveModalTitle,
  ResponsiveModalDescription
} from '@/components/ui/responsive-modal'
import { format } from 'date-fns'
import type { ScheduleMessageDTO, MessageTimingConfig } from '@/lib/services/api/models/templates.models'

interface MessagePreviewModalProps {
  message: ScheduleMessageDTO | null
  isOpen: boolean
  onClose: () => void
  timingConfig?: MessageTimingConfig // Optional timing config for template previews
  isTemplatePreview?: boolean // Flag to distinguish template vs schedule previews
}

export function MessagePreviewModal({ 
  message, 
  isOpen, 
  onClose, 
  timingConfig,
  isTemplatePreview = false 
}: MessagePreviewModalProps) {
  if (!message) return null

  // Format the send time for display (convert from Unix timestamp)
  const formattedSendTime = format(new Date(message.sendTime * 1000), 'MMM dd, h:mm a')
  
  // Calculate timing offset for display based on template timing config
  const getTimingOffset = () => {
    if (!timingConfig || !isTemplatePreview) {
      return null // Don't show timing offset for schedule previews
    }
    
    const { timeOffSet, unit, event } = timingConfig
    const unitText = unit.toLowerCase()
    
    // Format the timing based on the event and offset
    switch (event) {
      case 'BEFORE_TRIP_START':
        return `${timeOffSet} ${unitText} before trip`
      case 'BEFORE_TRIP_END':
        return `${timeOffSet} ${unitText} before trip end`
      case 'AFTER_TRIP_START':
        return `${timeOffSet} ${unitText} after trip start`
      case 'AFTER_TRIP_END':
        return `${timeOffSet} ${unitText} after trip end`
      default:
        return `${timeOffSet} ${unitText} before trip`
    }
  }

  // Get trip time from message data or template
  const getTripTime = () => {
    // This would typically come from the booking data
    // For now, using a calculated time based on send time
    const sendDate = new Date(message.sendTime * 1000)
    const tripDate = new Date(sendDate.getTime() + 2 * 60 * 60 * 1000) // 2 hours later
    return format(tripDate, 'h:mm a')
  }

  // Get location from message data or template
  const getLocation = () => {
    // This would typically come from the booking data
    // For now, using a placeholder that would be replaced with real data
    return 'Pickup Location'
  }

  // Get the message content with fallback
  const getMessageContent = () => {
    if (message.message && message.message.trim()) {
      return message.message
    }
    
    // Fallback message if message is empty
    return `Hi ${message.renterDetails.name}, I'll meet you at ${getLocation()} at ${getTripTime()} for your ${message.vehicleDetails.modelYear} ${message.vehicleDetails.make} ${message.vehicleDetails.model} pickup!`
  }

  // Get template name or create a meaningful identifier
  const getTemplateName = () => {
    // Since we don't have a template name in the API response,
    // we can create a meaningful identifier based on the booking and vehicle
    return `Booking ${message.bookingId} - ${message.vehicleDetails.make} ${message.vehicleDetails.model}`
  }

  // Get host name from user profile
  // TODO: This should be fetched from user profile/context
  const getHostName = () => {
    // This should come from user profile/context
    // For now, using a placeholder until we integrate with user profile
    return 'Host Name' // TODO: Replace with actual host name from user profile
  }

  // Get host phone from user profile
  // TODO: This should be fetched from user profile/context
  const getHostPhone = () => {
    // This should come from user profile/context
    // For now, using a placeholder until we integrate with user profile
    return '(555) 123-4567' // TODO: Replace with actual host phone from user profile
  }

  const timingOffset = getTimingOffset()

  return (
    <ResponsiveModal open={isOpen} onOpenChange={onClose}>
      <ResponsiveModalContent size="2xl" className="flex flex-col h-[85vh] max-h-[650px]">
        {/* Fixed Header */}
        <ResponsiveModalHeader className="flex-shrink-0 border-b border-gray-200 bg-white">
          <div className="flex items-center space-x-2">
            <MessageSquare className="h-5 w-5 text-blue-600" />
            <ResponsiveModalTitle>Message Preview</ResponsiveModalTitle>
          </div>
          <ResponsiveModalDescription className="text-sm text-gray-600 mt-1">
            {getTemplateName()}
          </ResponsiveModalDescription>
        </ResponsiveModalHeader>
        
        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto space-y-4">
          {/* Preview Context */}
          <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <User className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-blue-900">Preview as Renter</p>
                <p className="text-xs text-blue-600">This is how {message.renterDetails.name} will see your message</p>
              </div>
            </div>
            {timingOffset && (
              <div className="flex items-center space-x-2 text-xs text-blue-600">
                <Clock className="w-4 h-4" />
                <span>Sent {timingOffset}</span>
              </div>
            )}
          </div>

          {/* Message Card */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            {/* Message Header */}
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-100">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">
                    {getHostName().charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">{getHostName()} (Host)</p>
                  <p className="text-sm text-gray-500">Trip Message</p>
                </div>
              </div>
            </div>

            {/* Message Body */}
            <div className="px-6 py-6">
              <div className="prose prose-sm max-w-none">
                <div className="whitespace-pre-wrap text-gray-800 leading-relaxed">
                  {getMessageContent()}
                </div>
              </div>
            </div>

            {/* Message Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
              <div className="flex items-end justify-between text-xs text-gray-500">
                <span></span>
                <span>{formattedSendTime}</span>
              </div>
            </div>
          </div>

          {/* Preview Data Used */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900 mb-3">Preview Data Used</h4>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <p><span className="font-medium">Renter:</span> {message.renterDetails.name}</p>
                <p><span className="font-medium">Vehicle:</span> {message.vehicleDetails.modelYear} {message.vehicleDetails.make} {message.vehicleDetails.model}</p>
                <p><span className="font-medium">Trip Time:</span> {getTripTime()}</p>
              </div>
              <div className="space-y-1">
                <p><span className="font-medium">Host:</span> {getHostName()}</p>
                <p><span className="font-medium">Location:</span> {getLocation()}</p>
                <p><span className="font-medium">Phone:</span> {getHostPhone()}</p>
              </div>
            </div>
            <Button variant="link" className="mt-3 p-0 h-auto text-xs text-blue-600 hover:text-blue-800">
              Change Preview Data →
            </Button>
          </div>
        </div>

        {/* Fixed Footer */}
        <div className="flex-shrink-0 border-t border-gray-100 bg-gray-50 px-6 py-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Variables are automatically replaced with real trip data when sent
            </p>
            <Button
              onClick={onClose}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 text-sm font-medium"
            >
              Close Preview
            </Button>
          </div>
        </div>
      </ResponsiveModalContent>
    </ResponsiveModal>
  )
} 