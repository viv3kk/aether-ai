import { templateEndpoints, scheduleMessageEndpoints } from '../endpoints/templates.endpoints'
import type { 
  MessageTemplateDTO, 
  CreateMessageTemplateRequest,
  ScheduleMessageDTO,
  MessageActionRequest,
  PageScheduleMessageListDTO,
  ScheduleMessageStats
} from '../models/templates.models'
import { MultiValueMapStringString, Pageable } from '../models/booking.models'
import { SuccessDTO } from '../models/common.models'

/**
 * Service for message template operations
 * Based on OpenAPI spec: message-template-controller
 */
export const templateService = {
           /**
          * Get all message templates
          * @returns Promise with list of templates
          */
         async getTemplates(): Promise<MessageTemplateDTO[]> {
           const response = await templateEndpoints.getTemplates({})
           return response
         },

  /**
   * Get template by ID
   * @param templateId Template ID
   * @returns Promise with template details
   */
  async getTemplateById(templateId: string): Promise<MessageTemplateDTO> {
    const response = await templateEndpoints.getTemplateById({ params: { templateId } })
    return response
  },

  /**
   * Create a new message template
   * @param data Template creation data
   * @returns Promise with created template
   */
  async createTemplate(
    data: CreateMessageTemplateRequest
  ): Promise<MessageTemplateDTO> {
    const response = await templateEndpoints.createTemplate(data)
    return response.data
  },

  /**
   * Update template
   * @param templateId Template ID
   * @param data Template update data
   * @returns Promise with updated template
   */
  async updateTemplate(
    templateId: string,
    data: CreateMessageTemplateRequest
  ): Promise<MessageTemplateDTO> {
    const response = await templateEndpoints.updateTemplate(data, { params: { templateId } })
    return response
  },

  /**
   * Delete template (mark as inactive)
   * @param templateId Template ID
   * @returns Promise with success response
   */
  async deleteTemplate(templateId: string): Promise<{ message: string }> {
    const response = await templateEndpoints.deleteTemplate({ params: { templateId } })
    return response
  }
}

/**
 * Service for schedule message operations
 * Based on OpenAPI spec: schedule-message-controller
 */
export const scheduleMessageService = {
  /**
   * Get schedule message by ID
   * @param messageId Schedule message ID
   * @returns Promise with schedule message details
   */
  async getScheduleMessage(messageId: string): Promise<ScheduleMessageDTO> {
    const response = await scheduleMessageEndpoints.getScheduleMessage({ params: { messageId } })
    return response
  },

  /**
   * Perform action on schedule message (reschedule, skip, send now)
   * @param messageId Schedule message ID
   * @param action Action to perform
   * @returns Promise with success response
   */
  async performAction(messageId: string, action: MessageActionRequest): Promise<SuccessDTO> {
    const response = await scheduleMessageEndpoints.performAction(action, { params: { messageId } })
    return response
  },

  /**
   * Get paginated list of schedule messages
   * @param requestParams Query parameters for filtering
   * @param pageable Pagination parameters
   * @returns Promise with paginated list of schedule messages
   */
  async getScheduleMessages(
    requestParams?: MultiValueMapStringString | Record<string, string>,
    pageable?: Pageable
  ): Promise<PageScheduleMessageListDTO> {
    // Construct the parameters according to OpenAPI spec
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const params: Record<string, any> = {}
    
    // Add requestParams as query parameters
    if (requestParams) {
      Object.entries(requestParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          if (Array.isArray(value)) {
            // Handle MultiValueMapStringString format (string arrays)
            if (value.length > 0) {
              params[key] = value.length === 1 ? value[0] : value.join(',')
            }
          } else {
            // Handle regular object format (single strings)
            params[key] = value
          }
        }
      })
    }
    
    // Add pageable parameters
    if (pageable) {
      params.page = pageable.page || 0
      params.size = pageable.size || 20
      if (pageable.sort && pageable.sort.length > 0) {
        params.sort = pageable.sort.join(',')
      }
    } else {
      // Default pagination
      params.page = 0
      params.size = 20
    }
    
    const response = await scheduleMessageEndpoints.getScheduleMessages({ params })
    return response
  },

  /**
   * Get schedule message statistics
   * @returns Promise with schedule message statistics
   */
  async getStats(): Promise<ScheduleMessageStats> {
    const response = await scheduleMessageEndpoints.getStats({})
    return response
  },

  /**
   * Helper method to create MultiValueMapStringString from simple filters
   * @param filters Simple filter object
   * @returns MultiValueMapStringString for API consumption
   */
  convertToMultiValueMap(
    filters?: MultiValueMapStringString | Record<string, string>
  ): MultiValueMapStringString {
    if (!filters) return {}
    
    // If already in MultiValueMapStringString format, return as is
    if (Array.isArray(Object.values(filters)[0])) {
      return filters as MultiValueMapStringString
    }
    
    // Convert simple object to MultiValueMapStringString format
    const requestParams: MultiValueMapStringString = {}
    Object.entries(filters).forEach(([key, value]) => {
      requestParams[key] = [value]
    })
    
    return requestParams
  }
} 