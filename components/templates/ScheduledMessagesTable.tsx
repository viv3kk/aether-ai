'use client'

import { useState, useCallback } from 'react'
import { format } from 'date-fns'
import { 
  Calendar, 
  User, 
  Car, 
  Eye, 
  Send, 
  Calendar as CalendarIcon, 
  Trash2,
  Clock,
  CheckCircle,
  AlertTriangle,
  XCircle
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { useScheduleMessages, useScheduleMessageAction } from '@/lib/hooks/use-templates'
import { useTemplatesContext } from './TemplatesContext'
import { MessagePreviewModal } from './MessagePreviewModal'
import { RescheduleModal } from './RescheduleModal'
import type { ScheduleMessageDTO } from '@/lib/services/api/models/templates.models'

interface ScheduledMessagesTableProps {
  isLoading?: boolean
  isError?: boolean
  onRetry?: () => void
}

function getStatusIcon(status: string) {
  switch (status) {
    case 'SCHEDULED':
      return <Clock className="h-4 w-4 text-blue-600" />
    case 'SENT':
      return <CheckCircle className="h-4 w-4 text-green-600" />
    case 'FAILED':
      return <AlertTriangle className="h-4 w-4 text-red-600" />
    case 'CANCELLED':
      return <XCircle className="h-4 w-4 text-gray-600" />
    default:
      return <Clock className="h-4 w-4 text-gray-600" />
  }
}

function getStatusBadgeVariant(status: string) {
  switch (status) {
    case 'SCHEDULED':
      return 'default'
    case 'SENT':
      return 'secondary'
    case 'FAILED':
      return 'destructive'
    case 'CANCELLED':
      return 'outline'
    default:
      return 'default'
  }
}

export function ScheduledMessagesTable({ 
  isLoading, 
  isError, 
  onRetry 
}: ScheduledMessagesTableProps) {
  const { state, dispatch } = useTemplatesContext()
  const [selectedMessage, setSelectedMessage] = useState<ScheduleMessageDTO | null>(null)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  
  // Get scheduled messages with filters
  const requestParams: Record<string, string> = {}
  
  if (state.scheduledSearchQuery) {
    requestParams.search = state.scheduledSearchQuery
  }
  
  if (state.selectedStatusFilter !== 'all') {
    requestParams.status = state.selectedStatusFilter
  }
  
  if (state.selectedTimeFilter !== 'all') {
    requestParams.timeFilter = state.selectedTimeFilter
  }

  const { data: scheduleData, isLoading: isLoadingMessages } = useScheduleMessages(
    requestParams,
    {
      page: 0,
      size: 20
    }
  )

  const { mutate: performAction, isPending: isActionPending } = useScheduleMessageAction()

  // Performance optimization: Use useCallback to prevent unnecessary re-renders
  const handleViewMessage = useCallback((message: ScheduleMessageDTO) => {
    setSelectedMessage(message)
    setIsPreviewOpen(true)
  }, [])

  const handleSendNow = useCallback((messageId: string) => {
    performAction({
      messageId,
      action: { action: 'SEND_NOW' }
    })
  }, [performAction])

  const handleReschedule = useCallback((message: ScheduleMessageDTO) => {
    dispatch({ type: 'OPEN_RESCHEDULE_MODAL', payload: message })
  }, [dispatch])

  const handleDelete = useCallback((messageId: string) => {
    performAction({
      messageId,
      action: { action: 'SKIP' }
    })
  }, [performAction])

  const handleClosePreview = useCallback(() => {
    setIsPreviewOpen(false)
    setSelectedMessage(null)
  }, [])

  const handleRescheduleSubmit = useCallback((messageId: string, newSendTime: Date) => {
    performAction({
      messageId,
      action: { 
        action: 'RESCHEDULE',
        sendTime: newSendTime.toISOString() // Convert to ISO string format
      }
    })
    dispatch({ type: 'CLOSE_RESCHEDULE_MODAL' })
  }, [performAction, dispatch])

  const handleCloseReschedule = useCallback(() => {
    dispatch({ type: 'CLOSE_RESCHEDULE_MODAL' })
  }, [dispatch])

  if (isLoading || isLoadingMessages) {
    return (
      <Card className="bg-white border border-gray-200 shadow-sm">
        <CardContent className="p-6">
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center space-x-4 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-32" />
                <div className="h-4 bg-gray-200 rounded w-48" />
                <div className="h-4 bg-gray-200 rounded w-64" />
                <div className="h-4 bg-gray-200 rounded w-48" />
                <div className="h-4 bg-gray-200 rounded w-24" />
                <div className="h-4 bg-gray-200 rounded w-32" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (isError) {
    return (
      <Card className="bg-white border border-gray-200 shadow-sm">
        <CardContent className="p-6 text-center">
          <p className="text-red-600 mb-4">Failed to load scheduled messages</p>
          {onRetry && (
            <Button onClick={onRetry} variant="outline">
              Try Again
            </Button>
          )}
        </CardContent>
      </Card>
    )
  }

  const messages = scheduleData?.content || []

  if (messages.length === 0) {
    return (
      <Card className="bg-white border border-gray-200 shadow-sm">
        <CardContent className="p-12 text-center">
          <Send className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No scheduled messages</h3>
          <p className="text-gray-600">
            {state.scheduledSearchQuery || state.selectedStatusFilter !== 'all' || state.selectedTimeFilter !== 'all'
              ? 'No messages match your current filters.'
              : 'You haven\'t scheduled any messages yet.'}
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card className="bg-white border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  SEND TIME
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  RENTER NAME
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  VEHICLE
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  TEMPLATE NAME
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  STATUS
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ACTIONS
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {messages.map((message) => (
                <tr key={message.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-900">
                        {format(new Date(message.sendTime), 'MMM dd, h:mm a')}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4 text-gray-400" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {message.renterDetails.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {message.renterDetails.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <Car className="h-4 w-4 text-gray-400" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {message.vehicleDetails.modelYear} {message.vehicleDetails.make} {message.vehicleDetails.model}
                        </div>
                        <div className="text-sm text-gray-500">
                          Booking: {message.bookingId}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        Template {message.templateDetails.templateId.slice(0, 8)}
                      </div>
                      <div className="text-sm text-gray-500 truncate max-w-xs">
                        {message.message}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(message.status)}
                      <Badge variant={getStatusBadgeVariant(message.status)}>
                        {message.status}
                      </Badge>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleViewMessage(message)}
                        disabled={isActionPending}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleSendNow(message.id)}
                        disabled={isActionPending || message.status !== 'SCHEDULED'}
                      >
                        <Send className="h-4 w-4 text-green-600" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleReschedule(message)}
                        disabled={false }
                      >
                        <CalendarIcon className="h-4 w-4 text-orange-600" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(message.id)}
                        disabled={isActionPending}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <MessagePreviewModal 
        message={selectedMessage}
        isOpen={isPreviewOpen}
        onClose={handleClosePreview}
      />
      
      <RescheduleModal
        message={state.reschedulingMessage}
        isOpen={state.rescheduleModalOpen}
        onClose={handleCloseReschedule}
        onReschedule={handleRescheduleSubmit}
        isPending={isActionPending}
      />
    </>
  )
} 