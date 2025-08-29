import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { templateService, scheduleMessageService } from '@/lib/services/api/services/templates.service'
import { createCopyTemplateRequest, validateCopyTemplateName } from '@/lib/utils/template-utils'
import type {
  MessageTemplateDTO,
  CreateMessageTemplateRequest,
  MessageActionRequest,
} from '@/lib/services/api/models/templates.models'
import { MultiValueMapStringString, Pageable } from '@/lib/services/api/models/booking.models'

/**
 * Hook for managing message templates
 * Based on OpenAPI spec: message-template-controller
 */
export function useTemplates() {
  const queryClient = useQueryClient()

  // Create template
  const createTemplateMutation = useMutation({
    mutationFn: (data: CreateMessageTemplateRequest) => templateService.createTemplate(data),
    onSuccess: () => {
      // Invalidate and refetch templates after creating
      queryClient.invalidateQueries({ queryKey: ['templates'] })
    }
  })

  // Update template
  const updateTemplateMutation = useMutation({
    mutationFn: ({ templateId, data }: { templateId: string; data: CreateMessageTemplateRequest }) => 
      templateService.updateTemplate(templateId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] })
    }
  })

  // Delete template
  const deleteTemplateMutation = useMutation({
    mutationFn: (templateId: string) => templateService.deleteTemplate(templateId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] })
    }
  })

  return {
    // Mutations
    createTemplate: createTemplateMutation.mutate,
    createTemplateAsync: createTemplateMutation.mutateAsync,
    updateTemplate: updateTemplateMutation.mutate,
    updateTemplateAsync: updateTemplateMutation.mutateAsync,
    deleteTemplate: deleteTemplateMutation.mutate,
    deleteTemplateAsync: deleteTemplateMutation.mutateAsync,

    // Loading states
    isCreating: createTemplateMutation.isPending,
    isUpdating: updateTemplateMutation.isPending,
    isDeleting: deleteTemplateMutation.isPending,

    // Error handling
    error: createTemplateMutation.error || updateTemplateMutation.error || deleteTemplateMutation.error
  }
}

/**
 * Hook for template copy operations
 * Provides copy-specific functionality and state management
 */
export function useTemplateCopy() {
  const { createTemplateAsync, isCreating } = useTemplates()
  const [copyModalOpen, setCopyModalOpen] = useState(false)
  const [copyingTemplate, setCopyingTemplate] = useState<MessageTemplateDTO | null>(null)

  /**
   * Start the copy process for a template
   * @param template The template to copy
   */
  const startCopy = (template: MessageTemplateDTO) => {
    setCopyingTemplate(template)
    setCopyModalOpen(true)
  }

  /**
   * Close the copy modal and reset state
   */
  const closeCopyModal = () => {
    setCopyModalOpen(false)
    setCopyingTemplate(null)
  }

  /**
   * Validate copy template name
   * @param newName The new name to validate
   * @returns Validation result
   */
  const validateCopyName = (newName: string) => {
    if (!copyingTemplate) return { isValid: false, error: 'No template selected for copying' }
    return validateCopyTemplateName(newName, copyingTemplate.name)
  }

  /**
   * Create a copy of the template
   * @param newName The new name for the copied template
   * @param additionalData Additional data to override (optional)
   * @returns Promise with the created template
   */
  const copyTemplate = async (newName: string, additionalData?: Partial<MessageTemplateDTO>) => {
    if (!copyingTemplate) {
      throw new Error('No template selected for copying')
    }

    const validation = validateCopyTemplateName(newName, copyingTemplate.name)
    if (!validation.isValid) {
      throw new Error(validation.error!)
    }

    const copyRequest = createCopyTemplateRequest(copyingTemplate, newName)
    
    // Apply any additional data overrides
    if (additionalData) {
      Object.assign(copyRequest, additionalData)
    }

    return await createTemplateAsync(copyRequest)
  }

  return {
    // State
    copyModalOpen,
    copyingTemplate,
    
    // Actions
    startCopy,
    closeCopyModal,
    copyTemplate,
    validateCopyName,
    
    // Loading state
    isCopying: isCreating
  }
}

/**
 * Hook for fetching templates
 * Uses the actual API endpoint from OpenAPI spec
 */
export function useTemplatesList() {
  const {
    data,
    isLoading,
    isError,
    error,
    refetch
  } = useQuery({
    queryKey: ['templates'],
    queryFn: () => templateService.getTemplates(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  })

  return {
    templates: data || [], // ✅ Apply default here
    isLoading,
    isError,
    error,
    refetch
  }
}

/**
 * Hook for fetching a single template by ID
 */
export function useTemplateById(templateId: string) {
  const {
    data: template,
    isLoading,
    isError,
    error,
    refetch
  } = useQuery({
    queryKey: ['templates', templateId],
    queryFn: () => templateService.getTemplateById(templateId),
    enabled: !!templateId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  })

  return {
    template,
    isLoading,
    isError,
    error,
    refetch
  }
} 

// Schedule Message Hooks
export function useScheduleMessage(messageId: string) {
  return useQuery({
    queryKey: ['schedule-message', messageId],
    queryFn: () => scheduleMessageService.getScheduleMessage(messageId),
    enabled: !!messageId
  })
}

export function useScheduleMessages(
  requestParams?: MultiValueMapStringString | Record<string, string>,
  pageable?: Pageable
) {
  return useQuery({
    queryKey: ['schedule-messages', requestParams, pageable],
    queryFn: () => scheduleMessageService.getScheduleMessages(requestParams, pageable)
  })
}

export function useScheduleMessageStats() {
  return useQuery({
    queryKey: ['schedule-message-stats'],
    queryFn: () => scheduleMessageService.getStats()
  })
}

export function useScheduleMessageAction() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ messageId, action }: { messageId: string; action: MessageActionRequest }) =>
      scheduleMessageService.performAction(messageId, action),
    onSuccess: () => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['schedule-messages'] })
      queryClient.invalidateQueries({ queryKey: ['schedule-message-stats'] })
    }
  })
} 