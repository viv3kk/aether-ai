import type { MessageTemplateDTO, CreateMessageTemplateRequest } from '@/lib/services/api/models/templates.models'

/**
 * Utility functions for template operations
 */

/**
 * Creates a copy template request from an existing template
 * @param template The template to copy
 * @param newName The new name for the copied template
 * @returns CreateMessageTemplateRequest object
 */
export function createCopyTemplateRequest(
  template: MessageTemplateDTO, 
  newName: string
): CreateMessageTemplateRequest {
  // Extract variables from message body
  const extractMessageVariables = (messageBody: string): string[] => {
    const variableRegex = /\{\{(\w+)\}\}/g
    const variables = new Set<string>()
    let match

    while ((match = variableRegex.exec(messageBody)) !== null) {
      variables.add(match[1])
    }

    return Array.from(variables)
  }

  return {
    name: newName.trim(),
    category: template.category,
    useCase: template.useCase,
    vehicleIds: template.vehicles.map(v => v.vehicleId),
    timingConfig: {
      event: template.timingConfig.event,
      timeOffSet: template.timingConfig.timeOffSet,
      unit: template.timingConfig.unit
    },
    messageVariables: extractMessageVariables(template.messageBody),
    messageBody: template.messageBody.trim(),
    attachments: [] // Initialize empty - attachments will need to be re-uploaded
  }
}

/**
 * Generates a default copy name for a template
 * @param originalName The original template name
 * @returns The copy name with suffix
 */
export function generateCopyName(originalName: string): string {
  return `${originalName} (Copy)`
}

/**
 * Validates if a copy template name is valid
 * @param newName The new name to validate
 * @param originalName The original template name
 * @returns Validation result with error message if invalid
 */
export function validateCopyTemplateName(newName: string, originalName: string): { isValid: boolean; error?: string } {
  if (!newName.trim()) {
    return { isValid: false, error: 'Template name is required' }
  }

  if (newName.trim() === originalName) {
    return { isValid: false, error: 'Copy template name must be different from the original' }
  }

  return { isValid: true }
} 