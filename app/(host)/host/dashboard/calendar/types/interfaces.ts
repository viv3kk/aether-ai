import type { TEventColor, TBookingStatus, TEventType } from './index'

export interface IUser {
  id: string
  name: string
  picturePath: string | null
}

export interface IVehicle {
  id: string
  name: string
  make: string
  model: string
  year: number
  licensePlate: string
  color: string
  location: string
}

export interface IEvent {
  id: number
  startDate: string
  endDate: string
  title: string
  color: TEventColor
  description: string
  user: IUser
  // Vehicle rental specific fields
  vehicleId?: string
  vehicle?: IVehicle
  renterName?: string
  renterEmail?: string
  status?: TBookingStatus
  eventType?: TEventType
  amount?: number
}

export interface ICalendarCell {
  day: number
  currentMonth: boolean
  date: Date
} 