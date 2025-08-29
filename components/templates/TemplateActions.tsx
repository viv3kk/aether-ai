'use client'

import { Edit, Trash2, Copy, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTemplatesContext } from './TemplatesContext'
import { MessagePreviewModal } from './MessagePreviewModal'
import { useState } from 'react'
import type { MessageTemplateDTO, ScheduleMessageDTO } from '@/lib/services/api/models/templates.models'

interface TemplateActionsProps {
  template: MessageTemplateDTO
}

export function TemplateActions({ template }: TemplateActionsProps) {
  const { dispatch } = useTemplatesContext()
  const [previewMessage, setPreviewMessage] = useState<ScheduleMessageDTO | null>(null)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)

  const handleEdit = () => {
    dispatch({ type: 'OPEN_EDIT_MODAL', payload: template })
  }

  const handleDuplicate = () => {
    dispatch({ type: 'OPEN_COPY_MODAL', payload: template })
  }

  const handleDelete = () => {
    dispatch({ type: 'OPEN_DELETE_MODAL', payload: template })
  }

  const handlePreview = () => {
    // Create a mock ScheduleMessageDTO from the template for preview
    const mockMessage: ScheduleMessageDTO = {
      id: `preview_${template.id}`,
      sendTime: Math.floor(Date.now() / 1000) + 7200, // 2 hours from now
      bookingId: 'preview_booking',
      renterDetails: {
        renterId: 'preview_renter',
        name: 'John Smith',
        email: 'john.smith@example.com',
        phone: '(555) 123-4567',
        createdAt: Math.floor(Date.now() / 1000)
      },
      vehicleDetails: {
        vehicleId: 'preview_vehicle',
        vehicleName: template.vehicles[0]?.vehicleName || 'Sample Vehicle',
        make: template.vehicles[0]?.make || 'Toyota',
        model: template.vehicles[0]?.model || 'Camry',
        modelYear: template.vehicles[0]?.modelYear || 2024
      },
      message: template.messageBody, // Use the template message body
      templateDetails: {
        templateId: template.id,
        templateContent: template.messageBody
      },
      status: 'SCHEDULED',
      createdAt: Math.floor(Date.now() / 1000),
      updatedAt: Math.floor(Date.now() / 1000)
    }
    
    setPreviewMessage(mockMessage)
    setIsPreviewOpen(true)
  }

  const handleClosePreview = () => {
    setIsPreviewOpen(false)
    setPreviewMessage(null)
  }

  return (
    <>
      <div className="flex items-center space-x-2">
        {/* Preview */}
        <Button
          variant="ghost"
          size="icon"
          className="text-gray-600 hover:text-gray-900"
          title="Preview template"
          onClick={handlePreview}
        >
          <Eye className="h-4 w-4" />
        </Button>
        
        {/* Edit */}
        <Button
          variant="ghost"
          size="icon"
          className="text-gray-600 hover:text-gray-900"
          title="Edit template"
          onClick={handleEdit}
        >
          <Edit className="h-4 w-4" />
        </Button>
        
        {/* Duplicate */}
        <Button
          variant="ghost"
          size="icon"
          className="text-gray-600 hover:text-gray-900"
          title="Duplicate template"
          onClick={handleDuplicate}
        >
          <Copy className="h-4 w-4" />
        </Button>
        
        {/* Delete */}
        <Button
          variant="ghost"
          size="icon"
          className="text-red-600 hover:text-red-700 focus-visible:ring-red-200"
          title="Delete template"
          onClick={handleDelete}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      {/* Preview Modal */}
      <MessagePreviewModal
        message={previewMessage}
        isOpen={isPreviewOpen}
        onClose={handleClosePreview}
        timingConfig={template.timingConfig}
        isTemplatePreview={true}
      />
    </>
  )
} 