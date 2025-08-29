'use client'

import { useState, useEffect, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import {
  Clock,
  Upload,
  Eye,
  Mail,
  Save,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  ResponsiveModal,
  ResponsiveModalContent,
  ResponsiveModalHeader,
  ResponsiveModalTitle,
  ResponsiveModalFooter,
} from '@/components/ui/responsive-modal'
import { MessageBodyInput } from './MessageBodyInput'
import { ApplyToVehicles } from './ApplyToVehicles'
import { useTemplates } from '@/lib/hooks/use-templates'
import { useFileUpload } from '@/lib/hooks/use-file-upload'
import { toast } from 'sonner'
import { 
  TEMPLATE_CATEGORIES,
  TEMPLATE_USE_CASES,
  TIMING_EVENTS,
  TIME_UNITS
} from '@/lib/constants'
import { UPLOAD_ENUM } from '@/lib/constants/upload'
import type { MessageTemplateDTO, TemplateCategory, TemplateUseCase, TimingEvent, TimeUnit } from '@/lib/services/api/models/templates.models'
import type { File } from '@/lib/services/api/models/common.models'
import { generateCopyName, validateCopyTemplateName } from '@/lib/utils/template-utils'

interface CreateTemplateModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editingTemplate?: MessageTemplateDTO | null
  copyingTemplate?: MessageTemplateDTO | null
}

export function CreateTemplateModal({ open, onOpenChange, editingTemplate, copyingTemplate }: CreateTemplateModalProps) {
  const { createTemplateAsync, updateTemplateAsync, isCreating, isUpdating } = useTemplates()
  const { uploadMultipleFiles, isUploading } = useFileUpload()

  // Reset form when modal opens or when editing/copying template changes
  useEffect(() => {
    if (open) {
      if (editingTemplate) {
        // Pre-fill form with editing template data
        setFormData({
          name: editingTemplate.name,
          category: editingTemplate.category,
          useCase: editingTemplate.useCase,
          vehicleIds: editingTemplate.vehicles.map(v => v.vehicleId),
          event: editingTemplate.timingConfig.event,
          timeOffset: editingTemplate.timingConfig.timeOffSet.toString(),
          unit: editingTemplate.timingConfig.unit,
          messageBody: editingTemplate.messageBody,
          attachments: [] // Will be populated from uploaded files
        })
      } else if (copyingTemplate) {
        // Pre-fill form with copying template data (add copy suffix to name)
        setFormData({
          name: generateCopyName(copyingTemplate.name),
          category: copyingTemplate.category,
          useCase: copyingTemplate.useCase,
          vehicleIds: copyingTemplate.vehicles.map(v => v.vehicleId),
          event: copyingTemplate.timingConfig.event,
          timeOffset: copyingTemplate.timingConfig.timeOffSet.toString(),
          unit: copyingTemplate.timingConfig.unit,
          messageBody: copyingTemplate.messageBody,
          attachments: [] // Initialize empty - attachments will need to be re-uploaded
        })
      } else {
        // Reset to default values for new template
        setFormData({
          name: '',
          category: 'TRIP_START',
          useCase: 'STANDARD',
          vehicleIds: [],
          event: 'BEFORE_TRIP_START',
          timeOffset: '2',
          unit: 'HOURS',
          messageBody: `Hi {{renter_first_name}},

I'll meet you at DFW Terminal C Departures at {{trip_start_time}} for your {{vehicle_name}} pickup!

Meeting Details:
📍 Location: Terminal C - Departures Level, Door 6
🚗 Vehicle: {{vehicle_name}} ({{vehicle_color}})
⏰ Time: {{trip_start_time}}

Look for me holding a sign with your name. I'll be wearing a blue company shirt.`,
          attachments: []
        })
      }
    }
  }, [open, editingTemplate, copyingTemplate])

  const [formData, setFormData] = useState({
    name: '',
    category: 'TRIP_START',
    useCase: 'STANDARD',
    vehicleIds: [] as string[],
    event: 'BEFORE_TRIP_START',
    timeOffset: '2',
    unit: 'HOURS',
    messageBody: `Hi {{renter_first_name}},

I'll meet you at DFW Terminal C Departures at {{trip_start_time}} for your {{vehicle_name}} pickup!

Meeting Details:
📍 Location: Terminal C - Departures Level, Door 6
🚗 Vehicle: {{vehicle_name}} ({{vehicle_color}})
⏰ Time: {{trip_start_time}}

Look for me holding a sign with your name. I'll be wearing a blue company shirt.`,
    attachments: [] as File[]
  })



  const handleInputChange = (field: string, value: string | string[]) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }



  const onDrop = useCallback(async (acceptedFiles: globalThis.File[]) => {
    if (acceptedFiles.length === 0) return

    try {
      // Upload files using the upload flow
      const responses = await uploadMultipleFiles({ 
        files: acceptedFiles, 
        fileType: UPLOAD_ENUM.TEMPLATE_ATTACHMENT 
      })
      
      // Convert upload responses to File objects for form data
      const uploadedFiles: File[] = responses.map(response => ({
        id: response.id,
        name: response.originalFileName,
        relativePath: response.relativePath
      }))
      
      setFormData(prev => ({
        ...prev,
        attachments: [...prev.attachments, ...uploadedFiles]
      }))
      
      toast.success(`${acceptedFiles.length} file(s) uploaded successfully!`)
    } catch (error) {
      toast.error('Failed to upload files. Please try again.')
      console.error('Upload error:', error)
    }
  }, [uploadMultipleFiles])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.jpg', '.jpeg', '.png'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt']
    },
    maxSize: 5 * 1024 * 1024, // 5MB
    disabled: isUploading
  })

  const removeFile = (fileId: string) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter(file => file.id !== fileId)
    }))
  }

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast.error('Template name is required')
      return
    }

    if (!formData.messageBody.trim()) {
      toast.error('Message body is required')
      return
    }

    // Validate copy template name is different from original
    if (copyingTemplate) {
      const validation = validateCopyTemplateName(formData.name, copyingTemplate.name)
      if (!validation.isValid) {
        toast.error(validation.error!)
        return
      }
    }

    try {
      // Extract variables from message body (e.g., {{variable_name}})
      const extractMessageVariables = (messageBody: string): string[] => {
        const variableRegex = /\{\{(\w+)\}\}/g
        const variables = new Set<string>()
        let match

        while ((match = variableRegex.exec(messageBody)) !== null) {
          variables.add(match[1])
        }

        return Array.from(variables)
      }

      // Prepare the data for the API
      const templateData = {
        name: formData.name.trim(),
        category: formData.category as TemplateCategory,
        useCase: formData.useCase as TemplateUseCase,
        vehicleIds: formData.vehicleIds.length > 0 ? formData.vehicleIds : [],
        timingConfig: {
          event: formData.event as TimingEvent,
          timeOffSet: parseInt(formData.timeOffset),
          unit: formData.unit as TimeUnit
        },
        messageVariables: extractMessageVariables(formData.messageBody),
        messageBody: formData.messageBody.trim(),
        attachments: formData.attachments // Use the uploaded File objects directly
      }

      if (editingTemplate) {
        // Update existing template
        await updateTemplateAsync({ templateId: editingTemplate.id, data: templateData })
        toast.success('Template updated successfully!')
      } else {
        // Create new template (either new or copy)
        await createTemplateAsync(templateData)
        toast.success(copyingTemplate ? 'Template copied successfully!' : 'Template created successfully!')
        
        // Reset form data before closing modal (only for new templates, not copies)
        if (!copyingTemplate) {
          setFormData({
            name: '',
            category: 'TRIP_START',
            useCase: 'STANDARD',
            vehicleIds: [],
            event: 'BEFORE_TRIP_START',
            timeOffset: '2',
            unit: 'HOURS',
            messageBody: `Hi {{renter_first_name}},

I'll meet you at DFW Terminal C Departures at {{trip_start_time}} for your {{vehicle_name}} pickup!

Meeting Details:
📍 Location: Terminal C - Departures Level, Door 6
🚗 Vehicle: {{vehicle_name}} ({{vehicle_color}})
⏰ Time: {{trip_start_time}}

Look for me holding a sign with your name. I'll be wearing a blue company shirt.`,
            attachments: []
          })
        }
      }
      
      onOpenChange(false)
    } catch (err) {
      console.error(editingTemplate ? 'Failed to update template:' : 'Failed to create template:', err)
      toast.error(editingTemplate ? 'Failed to update template. Please try again.' : 'Failed to create template. Please try again.')
    }
  }



  const handlePreview = () => {
    // TODO: Implement preview functionality
    console.log('Preview template')
  }

  const handleSendTest = () => {
    // TODO: Implement test send functionality
    console.log('Send test message')
  }

  const formatTimeMessage = () => {
    const { timeOffset, unit, event } = formData
    const eventText = event.replace(/_/g, ' ').toLowerCase()
    return `This message will be sent **${timeOffset} ${unit.toLowerCase()}** before ${eventText}`
  }

  return (
    <ResponsiveModal open={open} onOpenChange={onOpenChange}>
      <ResponsiveModalContent size="2xl" className="max-h-[90vh] flex flex-col">
        <ResponsiveModalHeader className="text-left">
          <ResponsiveModalTitle>
            {editingTemplate ? 'Edit Template' : copyingTemplate ? 'Copy Template' : 'Create New Template'}
          </ResponsiveModalTitle>
        </ResponsiveModalHeader>

        <div className="space-y-6 flex-1 overflow-y-auto p-4">
          {/* Template Name */}
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium">
              Template Name *
            </Label>
            <Input
              id="name"
              placeholder="e.g., DFW Airport Dropoff Instructions"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
            />
          </div>

          {/* Category and Use Case */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category" className="text-sm font-medium">
                Category
              </Label>
              <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TEMPLATE_CATEGORIES.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="useCase" className="text-sm font-medium">
                Use Case
              </Label>
              <Select value={formData.useCase} onValueChange={(value) => handleInputChange('useCase', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TEMPLATE_USE_CASES.map((useCase) => (
                    <SelectItem key={useCase.value} value={useCase.value}>
                      {useCase.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Apply To Vehicles */}
          <ApplyToVehicles
            selectedVehicleIds={formData.vehicleIds}
            onVehicleSelectionChange={(vehicleIds) => handleInputChange('vehicleIds', vehicleIds)}
          />

          {/* When should this message be sent? */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">When should this message be sent?</h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="event" className="text-sm font-medium">
                  Relative to Event
                </Label>
                <Select value={formData.event} onValueChange={(value) => handleInputChange('event', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TIMING_EVENTS.map((event) => (
                      <SelectItem key={event.value} value={event.value}>
                        {event.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="timeOffset" className="text-sm font-medium">
                  Time Offset
                </Label>
                <Input
                  id="timeOffset"
                  type="number"
                  value={formData.timeOffset}
                  onChange={(e) => handleInputChange('timeOffset', e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="unit" className="text-sm font-medium">
                  Unit
                </Label>
                <Select value={formData.unit} onValueChange={(value) => handleInputChange('unit', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TIME_UNITS.map((unit) => (
                      <SelectItem key={unit.value} value={unit.value}>
                        {unit.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Info box */}
            <div className="flex items-start p-3 bg-blue-50 rounded-lg">
              <Clock className="h-4 w-4 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-blue-800">
                {formatTimeMessage()}
              </p>
            </div>
          </div>

          {/* Message Body */}
          <MessageBodyInput
            value={formData.messageBody}
            onChange={(value) => handleInputChange('messageBody', value)}
            placeholder="Enter your message content..."
          />

          {/* Attachments */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Attachments (Optional)</h3>
            
            {/* File Upload Zone with React Dropzone */}
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${
                isDragActive 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-300 hover:border-gray-400'
              } ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
            >
              <input {...getInputProps()} />
              <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600 mb-2">
                {isDragActive 
                  ? 'Drop files here...' 
                  : 'Drag and drop files here, or click to select'
                }
              </p>
              <Button 
                variant="outline" 
                size="sm" 
                className="mb-2" 
                disabled={isUploading}
              >
                {isUploading ? 'Uploading...' : 'Choose Files'}
              </Button>
              <p className="text-xs text-gray-500">
                Supported: PDF, JPG, PNG, DOC, DOCX (Max 5MB each)
              </p>
            </div>

            {/* Upload Progress */}
            {isUploading && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Uploading files...</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300 animate-pulse"
                    style={{ width: '100%' }}
                  />
                </div>
              </div>
            )}

            {/* Uploaded Files List */}
            {formData.attachments.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Uploaded Files:</h4>
                <div className="space-y-2">
                  {formData.attachments.map((file) => (
                    <div key={file.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-md">
                      <div className="flex items-center space-x-2">
                        <Upload className="h-4 w-4 text-gray-500" />
                        <span className="text-sm text-gray-700">{file.name}</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFile(file.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <ResponsiveModalFooter className="flex-col sm:flex-row sm:justify-between border-t bg-background pt-4 mt-6">
          <div className="text-sm text-gray-500">
            {editingTemplate ? 'Edit template' : copyingTemplate ? 'Copying template' : 'New template'}
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <Button variant="outline" onClick={handlePreview} className="flex items-center">
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
            <Button variant="outline" onClick={handleSendTest} className="flex items-center">
              <Mail className="h-4 w-4 mr-2" />
              Send Test
            </Button>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={isCreating || isUpdating}
              className="flex items-center"
            >
              <Save className="h-4 w-4 mr-2" />
              {(isCreating || isUpdating) ? 
                (editingTemplate ? 'Updating...' : copyingTemplate ? 'Creating Copy...' : 'Creating...') : 
                (editingTemplate ? 'Update Template' : copyingTemplate ? 'Create Copy' : 'Save Template')
              }
            </Button>
          </div>
        </ResponsiveModalFooter>
      </ResponsiveModalContent>
    </ResponsiveModal>
  )
} 