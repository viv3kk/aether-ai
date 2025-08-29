import { collection, onSnapshot } from 'firebase/firestore'
import { notificationEndpoints } from '../endpoints/notification.endpoints'
import type { Notification, GenerateNotificationRequest } from '../models/notification.models'
import { RequestOptions } from '../types'
import { db } from '@/lib/firebase'

/**
 * Service for notification-related operations
 */
export const notificationService = {
  /**
   * Get all notifications for the current user
   * @param options Additional request options
   * @returns Promise with notifications array
   */
  async getNotifications(options?: RequestOptions): Promise<Notification[]> {
    const response = await notificationEndpoints.getNotifications(options || {})
    return response.data || []
  },

  // Real-time notification
  realTimeNotifications(callback: (notifications: Notification[]) => void): () => void {
    const notificationsData = onSnapshot(collection(db, "notifications"), (snapshot) => {
      const notifications = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      })) as Notification[]
      callback(notifications)
    })

    return notificationsData // for cleanup
  },

  /**
   * Generate a new notification
   * @param data Notification data
   * @param options Additional request options
   * @returns Promise with success response
   */
  async generateNotification(
    data: GenerateNotificationRequest,
    options?: RequestOptions
  ): Promise<void> {
    await notificationEndpoints.generateNotification(data, options)
  },

  /**
   * Mark a specific notification as read
   * @param notificationId Notification ID
   * @param options Additional request options
   * @returns Promise with success response
   */
  async markAsRead(
    notificationId: string,
    options?: RequestOptions
  ): Promise<void> {
    await notificationEndpoints.markAsRead(undefined, {
      ...options,
      params: { notificationId, ...options?.params }
    })
  },

  /**
   * Mark all notifications as read
   * @param options Additional request options
   * @returns Promise with success response
   */
  async markAllAsRead(options?: RequestOptions): Promise<void> {
    await notificationEndpoints.markAllAsRead(undefined, options || {})
  }
} 