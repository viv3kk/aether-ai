import { createApiService } from '../client/endpointFactory'
import type { GenerateNotificationRequest, NotificationListResponse, SuccessResponse } from '../models/notification.models'
import { RequestOptions } from '../types'

/**
 * Notification API endpoints
 */
export const notificationEndpoints = createApiService('/secure/notification', (endpoint, path) => ({
  /**
   * Get all notifications for user
   * @param options Request options
   * @returns List of notifications
   */
  getNotifications: endpoint<RequestOptions, NotificationListResponse>(
    path,
    'GET'
  ),

  /**
   * Generate a new notification
   * @param data Notification data
   * @returns Success response
   */
  generateNotification: endpoint<GenerateNotificationRequest, SuccessResponse>(
    `${path}/generate`,
    'POST'
  ),

  /**
   * Mark a specific notification as read
   * @param data Empty data (PATCH request)
   * @returns Success response
   */
  markAsRead: endpoint<void, SuccessResponse>(
    `${path}/mark-read/{notificationId}`,
    'PATCH'
  ),

  /**
   * Mark all notifications as read
   * @param data Empty data (PATCH request)
   * @returns Success response
   */
  markAllAsRead: endpoint<void, SuccessResponse>(
    `${path}/mark-all-read`,
    'PATCH'
  )
})) 