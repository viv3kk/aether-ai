import { createApiService } from '../client/endpointFactory'
import {
  SendMessageRequest,
  ReactionRequest,
  ChatDTO,
  PageChatListingDTO
} from '../models/booking.models'
import { SuccessDTO } from '../models/common.models'
import { RequestOptions } from '../types'

/**
 * Chat API endpoints for bookings
 */
export const chatEndpoints = createApiService('/secure/bookings', (endpoint, path) => ({
  /**
   * Send message to a booking
   */
  sendMessage: endpoint<SendMessageRequest, SuccessDTO>(
    `${path}/{bookingId}/chat/message`,
    'POST'
  ),

  /**
   * React to a message
   */
  reactToMessage: endpoint<ReactionRequest, SuccessDTO>(
    `${path}/{bookingId}/chat/message/react`,
    'PATCH'
  ),

  /**
   * Get chat for a booking
   */
  getChat: endpoint<RequestOptions, ChatDTO>(
    `${path}/{bookingId}/chat`,
    'GET'
  ),

  /**
   * Get unread messages for a booking
   */
  getUnreadMessages: endpoint<RequestOptions, ChatDTO>(
    `${path}/{bookingId}/chat/message/unread`,
    'GET'
  ),

  /**
   * Mark message as read
   */
  markMessageAsRead: endpoint<RequestOptions, SuccessDTO>(
    `${path}/{bookingId}/chat/message/read`,
    'PATCH'
  ),

  /**
   * List all chats with booking info (paginated)
   */
  listChats: endpoint<RequestOptions, PageChatListingDTO>(
    `${path}/chats`,
    'GET'
  )
})) 