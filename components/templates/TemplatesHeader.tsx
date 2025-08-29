'use client'

import { Plus, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTemplatesContext } from './TemplatesContext'
import { MessagePreviewModal } from './MessagePreviewModal'
import { useState } from 'react'
import type { ScheduleMessageDTO, MessageTimingConfig } from '@/lib/services/api/models/templates.models'

interface TemplatesHeaderProps {
  filteredCount: number
  totalCount: number
}

export function TemplatesHeader({ filteredCount, totalCount }: TemplatesHeaderProps) {
  const { dispatch } = useTemplatesContext()
  const [previewMessage, setPreviewMessage] = useState<ScheduleMessageDTO | null>(null)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)

  const handleCreateTemplate = () => {
    dispatch({ type: 'OPEN_CREATE_MODAL' })
  }

  const handlePreviewTemplate = () => {
    // Create a sample template for preview
    const sampleMessage: ScheduleMessageDTO = {
      id: 'preview_sample',
      sendTime: Math.floor(Date.now() / 1000) + 7200, // 2 hours from now
      bookingId: 'sample_booking',
      renterDetails: {
        renterId: 'sample_renter',
        name: 'John Smith',
        email: 'john.smith@example.com',
        phone: '(555) 123-4567',
        createdAt: Math.floor(Date.now() / 1000)
      },
      vehicleDetails: {
        vehicleId: 'sample_vehicle',
        vehicleName: 'Tesla Model 3',
        make: 'Tesla',
        model: 'Model 3',
        modelYear: 2024
      },
      message: `Hi John Smith,

I'll meet you at DFW Terminal C Departures at 3:00 PM for your Tesla Model 3 pickup!

Meeting Details:
📍 Location: Terminal C - Departures Level, Door 6
🚗 Vehicle: Tesla Model 3 (Midnight Silver)
⏰ Time: 3:00 PM

Look for me holding a sign with your name. I'll be wearing a blue company shirt.`,
      templateDetails: {
        templateId: 'sample_template',
        templateContent: `Hi {{renter_name}},

I'll meet you at {{pickup_location}} at {{trip_start_time}} for your {{vehicle_name}} pickup!

Meeting Details:
📍 Location: {{pickup_location}}
🚗 Vehicle: {{vehicle_name}} ({{vehicle_color}})
⏰ Time: {{trip_start_time}}

Look for me holding a sign with your name. I'll be wearing a blue company shirt.`
      },
      status: 'SCHEDULED',
      createdAt: Math.floor(Date.now() / 1000),
      updatedAt: Math.floor(Date.now() / 1000)
    }
    
    setPreviewMessage(sampleMessage)
    setIsPreviewOpen(true)
  }

  const handleClosePreview = () => {
    setIsPreviewOpen(false)
    setPreviewMessage(null)
  }

  // Sample timing config for the preview
  const sampleTimingConfig: MessageTimingConfig = {
    event: 'BEFORE_TRIP_START',
    timeOffSet: 2,
    unit: 'HOURS'
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Message Templates</h1>
          <p className="text-sm text-gray-500">
            {filteredCount} of {totalCount} templates
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" onClick={handlePreviewTemplate}>
            <Eye className="h-4 w-4 mr-2" />
            Preview Template
          </Button>
          <Button onClick={handleCreateTemplate}>
            <Plus className="h-4 w-4 mr-2" />
            Create New Template
          </Button>
        </div>
      </div>

      {/* Preview Modal */}
      <MessagePreviewModal
        message={previewMessage}
        isOpen={isPreviewOpen}
        onClose={handleClosePreview}
        timingConfig={sampleTimingConfig}
        isTemplatePreview={true}
      />
    </>
  )
} 