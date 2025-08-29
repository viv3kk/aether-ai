import { createApiService } from '../client/endpointFactory'
import type {
  CreateMessageTemplateRequest,
  MessageTemplateResponse,
  MessageTemplateDTO,
  ScheduleMessageDTO,
  MessageActionRequest,
  PageScheduleMessageListDTO,
  ScheduleMessageStats
} from '../models/templates.models'
import { RequestOptions } from '../types'
import { SuccessDTO } from '../models/common.models'

/**
 * Message Template API endpoints
 * Based on OpenAPI spec: message-template-controller
 */
export const templateEndpoints = createApiService('/secure/message-template', (endpoint, path) => ({
           /**
          * Get all message templates
          * @param options Request options
          * @returns List of templates
          */
         getTemplates: endpoint<RequestOptions, MessageTemplateDTO[]>(
           path,
           'GET'
         ),

  /**
   * Create a new message template
   * @param data Template creation data
   * @returns Created template
   */
  createTemplate: endpoint<CreateMessageTemplateRequest, MessageTemplateResponse>(
    path,
    'POST'
  ),

  /**
   * Get template by ID
   * @param options Request options with template ID parameter
   * @returns Template details
   */
  getTemplateById: endpoint<RequestOptions, MessageTemplateDTO>(
    `${path}/{templateId}`,
    'GET'
  ),

  /**
   * Update template
   * @param data Template update data
   * @param options Request options with template ID parameter
   * @returns Updated template
   */
  updateTemplate: endpoint<CreateMessageTemplateRequest, MessageTemplateDTO>(
    `${path}/{templateId}`,
    'PUT'
  ),

  /**
   * Delete template (mark as inactive)
   * @param options Request options with template ID parameter
   * @returns Success response
   */
  deleteTemplate: endpoint<RequestOptions, { message: string }>(
    `${path}/{templateId}`,
    'DELETE'
  )
}))

/**
 * Schedule Message API endpoints
 * Based on OpenAPI spec: schedule-message-controller
 */
export const scheduleMessageEndpoints = createApiService('/secure/schedule/message', (endpoint, path) => ({
  /**
   * Get schedule message by ID
   * @param options Request options with message ID parameter
   * @returns Schedule message details
   */
  getScheduleMessage: endpoint<RequestOptions, ScheduleMessageDTO>(
    `${path}/{messageId}`,
    'GET'
  ),

  /**
   * Perform action on schedule message (reschedule, skip, send now)
   * @param data Action request data
   * @param options Request options with message ID parameter
   * @returns Success response
   */
  performAction: endpoint<MessageActionRequest, SuccessDTO>(
    `${path}/{messageId}`,
    'PATCH'
  ),

  /**
   * Get paginated list of schedule messages
   * @param options Request options with query parameters and pagination
   * @returns Paginated list of schedule messages
   */
  getScheduleMessages: endpoint<RequestOptions, PageScheduleMessageListDTO>(
    path,
    'GET'
  ),

  /**
   * Get schedule message statistics
   * @param options Request options
   * @returns Schedule message statistics
   */
  getStats: endpoint<RequestOptions, ScheduleMessageStats>(
    `${path}/stats`,
    'GET'
  )
})) 