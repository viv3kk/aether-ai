import type { File } from './common.models'

// API Types based on actual API response
export interface MessageTemplateDTO {
  id: string
  name: string
  messageBody: string
  vehicles: VehicleDTO[]
  category: TemplateCategory
  useCase: TemplateUseCase
  timingConfig: MessageTimingConfig
  createdAt: string
  updatedAt: string
  createdBy: string
  updatedBy: string
}

// Legacy interface for backward compatibility (if needed)
export interface MessageTemplateListDTO {
  id: string
  name: string
  messageBody: string
  vehicles: VehicleDTO[]
}

export interface VehicleDTO {
  vehicleId: string
  vehicleName: string
  make: string
  model: string
  modelYear: number
}

export interface MessageTimingConfig {
  event: TimingEvent
  timeOffSet: number
  unit: TimeUnit
}

export type TemplateCategory = 
  | 'CUSTOM'
  | 'TRIP_START'
  | 'TRIP_END'
  | 'CHECK_IN'
  | 'CHECK_OUT'
  | 'REMINDER'
  | 'INVOICE'

export type TemplateUseCase = 
  | 'STANDARD'
  | 'TRIP_REMOE_UNLOCK'
  | 'AIRTPORT_DELIVERY'
  | 'CUSTOM_DELIVERY'
  | 'KEY_HANDOFF_INSTRUCTIONS'
  | 'EARLY_RETURN'
  | 'TRIP_END'
  | 'OTHER'

export type TimingEvent = 
  | 'BEFORE_TRIP_START'
  | 'BEFORE_TRIP_END'
  | 'AFTER_TRIP_START'
  | 'AFTER_TRIP_END'

export type TimeUnit = 'HOURS' | 'MINUTES' | 'DAYS'

// Request/Response Types
export interface CreateMessageTemplateRequest {
  name: string
  category: TemplateCategory
  useCase: TemplateUseCase
  vehicleIds: string[]
  timingConfig: MessageTimingConfig
  messageVariables: string[]
  messageBody: string
  attachments: File[]
}

export interface UpdateMessageTemplateRequest extends Partial<CreateMessageTemplateRequest> {
  id: string
}

export interface MessageTemplateListResponse {
  data: MessageTemplateDTO[]
  total: number
  page: number
  size: number
}

export interface MessageTemplateResponse {
  data: MessageTemplateDTO
} 

// Schedule Message Types - Updated to match actual API response
export interface ScheduleMessageDTO {
  id: string
  sendTime: number // Unix timestamp
  bookingId: string
  renterDetails: RenterDetails
  vehicleDetails: VehicleDetails
  message: string // The actual message content with variables replaced
  templateDetails: TemplateDetails
  status: ScheduleMessageStatus
  createdAt: number // Unix timestamp
  updatedAt: number // Unix timestamp
}

export interface RenterDetails {
  renterId: string // Changed from 'id' to 'renterId'
  name: string
  email: string
  phone: string
  createdAt: number // Unix timestamp
}

export interface VehicleDetails {
  vehicleId: string // Changed from 'id' to 'vehicleId'
  vehicleName: string | null // Can be null
  make: string
  model: string
  modelYear: number // Changed from 'year' to 'modelYear'
}

export interface TemplateDetails {
  templateId: string // Changed from 'id' to 'templateId'
  templateContent: string // The original template with variables
}

export type ScheduleMessageStatus = 'SCHEDULED' | 'SENT' | 'FAILED' | 'CANCELLED'

export interface MessageActionRequest {
  action: MessageAction
  sendTime?: string
  skipAll?: boolean
}

export type MessageAction = 'RESCHEDULE' | 'SKIP' | 'SEND_NOW'

export interface PageScheduleMessageListDTO {
  content: ScheduleMessageDTO[]
  pageable: {
    pageNumber: number
    pageSize: number
    sort: {
      empty: boolean
      sorted: boolean
      unsorted: boolean
    }
    offset: number
    paged: boolean
    unpaged: boolean
  }
  last: boolean
  totalElements: number
  totalPages: number
  first: boolean
  size: number
  number: number
  sort: {
    empty: boolean
    sorted: boolean
    unsorted: boolean
  }
  numberOfElements: number
  empty: boolean
}

export interface ScheduleMessageStats {
  totalScheduled: number
  totalSent: number
  totalFailed: number
  totalCancelled: number
} 