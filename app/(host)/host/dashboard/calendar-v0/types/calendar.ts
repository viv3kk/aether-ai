export type TCalendarView = "day" | "week" | "month" | "year" | "agenda"
export type TBookingStatus = "pending" | "confirmed" | "cancelled" | "completed"
export type TEventType = "booking" | "maintenance" | "blocked" | "available"
export type TBookingColor = "blue" | "green" | "red" | "yellow" | "purple" | "orange" | "gray"
export type TBadgeVariant = "dot" | "colored" | "mixed"
export type TVisibleHours = { from: number; to: number }
export type TWorkingHours = { [key: number]: { from: number; to: number } }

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

export interface IBooking {
  id: number
  vehicleId: string
  startDate: string
  endDate: string
  renterName: string
  renterEmail: string
  status: TBookingStatus
  eventType: TEventType
  title: string
  description: string
  amount: number
  vehicle: IVehicle
}

export interface ICalendarCell {
  day: number
  currentMonth: boolean
  date: Date
}

export interface ICalendarFilters {
  vehicleId: string | "all"
  status: TBookingStatus | "all"
  location: string | "all"
  eventType: TEventType | "all"
}

// New interfaces for advanced features
export interface IBookingFormData {
  vehicleId: string
  title: string
  description: string
  startDate: Date
  startTime: { hour: number; minute: number }
  endDate: Date
  endTime: { hour: number; minute: number }
  renterName: string
  renterEmail: string
  status: TBookingStatus
  eventType: TEventType
  amount: number
}

export interface ICalendarSettings {
  workingHours: TWorkingHours
  visibleHours: TVisibleHours
  badgeVariant: TBadgeVariant
  view: TCalendarView
}

export interface IBookingWithPosition extends IBooking {
  position?: number
  width?: number
  left?: number
  isFirstDay?: boolean
  isLastDay?: boolean
  isContinuation?: boolean
} 