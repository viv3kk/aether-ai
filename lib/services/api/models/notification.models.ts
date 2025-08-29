export interface Notification {
  id: string
  type: 'BOOKING_CHAT_RENTER_MESSAGE' | 'BOOKING_CHAT_HOST_MESSAGE' | 'BOOKING_CONFIRMED' | 'BOOKING_DOCUMENT_REJECTED' | 'BOOKING_DOCUMENT_MISSING' | 'BOOKING_DOCUMENT_APPROVED' | 'BOOKING_DOCUMENT_ACTION_REQUIRED' | 'BOOKING_CHECK_IN_REQUIRED' | 'BOOKING_CHECK_IN_DONE' | 'BOOKING_CHECK_OUT_DONE'
  title: string
  message: string
  senderId: string
  receiverId: string
  relativeId: string
  read: boolean
  createdAt: { epochSecond: number; nano: number };
  updatedAt: { epochSecond: number; nano: number };
}

export interface GenerateNotificationRequest {
  id: string
  type: Notification['type']
  title: string
  message: string
  senderId: string
  receiverId: string
  relativeId: string
  read: boolean
  createdAt: string
  updatedAt: string
}

export interface NotificationListResponse {
  data: Notification[]
}

export interface SuccessResponse {
  message: string
} 