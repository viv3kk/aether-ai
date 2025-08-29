export interface Conversation {
  id: string
  renterName: string
  vehicle: string
  vehicleImage: string
  images?: Array<{ relativePath?: string }>
  tripDates: string
  status: 'pending' | 'confirmed' | 'active' | 'cancelled' | 'completed' | 'rejected'
  unreadCount: number
  lastMessage: string
  tags: string[]
  online: boolean
}

export interface Message {
  id: string
  source: MessageSource
  senderName: string
  text: string
  createdAt: string
  read: boolean
  reactions?: Array<{
    emoji: string
    count: number
    users: string[]
  }>
  files?: Array<{
    id: string
    relativePath: string
    name: string
  }>
} 

export enum MessageSource {
  HOST = 'HOST',
  CO_HOST = 'CO_HOST',
  RENTER = 'RENTER',
}