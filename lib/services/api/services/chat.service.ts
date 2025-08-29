import { chatEndpoints } from '../endpoints/chat.endpoints'
import type {
  SendMessageRequest,
  ReactionRequest,
  ChatDTO
} from '../models/booking.models'
import { SuccessDTO } from '../models/common.models'
import { RequestOptions } from '../types'

/**
 * Service for chat-related operations for bookings
 */
export const chatService = {
  /**
   * Send message to a booking
   */
  async sendMessage(
    bookingId: string,
    data: SendMessageRequest,
    options?: RequestOptions
  ): Promise<SuccessDTO> {
    console.log('ChatService - sendMessage - Booking ID:', bookingId, 'Data:', data)
    return await chatEndpoints.sendMessage(data, {
      ...options,
      params: { bookingId, ...options?.params }
    })
  },

  /**
   * React to a message
   */
  async reactToMessage(
    bookingId: string,
    data: ReactionRequest,
    options?: RequestOptions
  ): Promise<SuccessDTO> {
    console.log('ChatService - reactToMessage - Booking ID:', bookingId, 'Data:', data)
    return await chatEndpoints.reactToMessage(data, {
      ...options,
      params: { bookingId, ...options?.params }
    })
  },

  /**
   * Get chat for a booking
   * @param bookingId Booking ID
   * @param options Additional request options
   * @returns Promise with chat data
   */
  async getChat(
    bookingId: string,
    options?: RequestOptions
  ): Promise<ChatDTO> {
    console.log('ChatService - getChat - Booking ID:', bookingId)
    return await chatEndpoints.getChat({
      ...options,
      params: { bookingId, ...options?.params }
    })
  },

  /**
   * Get unread messages for a booking
   * @param bookingId Booking ID
   * @param options Additional request options
   * @returns Promise with unread messages data
   */
  async getUnreadMessages(
    bookingId: string,
    options?: RequestOptions
  ): Promise<ChatDTO> {
    console.log('ChatService - getUnreadMessages - Booking ID:', bookingId)
    return await chatEndpoints.getUnreadMessages({
      ...options,
      params: { bookingId, ...options?.params }
    })
  },

  /**
   * Mark message as read (accepts bookingId only, calls endpoint with empty data and params)
   */
  async markMessageAsRead(
    bookingId: string
  ): Promise<SuccessDTO> {
    console.log('ChatService - markMessageAsRead', bookingId)
    return await chatEndpoints.markMessageAsRead({}, { params: { bookingId } })
  },

  /**
   * List all chats with booking info (paginated)
   */
  async listChats(
    params: Record<string, string | number> = {},
    options?: RequestOptions
  ) {
    console.log('ChatService - listChats - Params:', params)
    return await chatEndpoints.listChats({
      ...options,
      params: { ...params, ...options?.params }
    })
  }
} 