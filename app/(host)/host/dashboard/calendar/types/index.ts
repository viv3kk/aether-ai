export type TCalendarView = "day" | "week" | "month" | "year" | "agenda"
export type TEventColor = "blue" | "green" | "red" | "yellow" | "purple" | "orange" | "gray"
export type TBadgeVariant = "dot" | "colored" | "mixed"
export type TWorkingHours = { [key: number]: { from: number; to: number } }
export type TVisibleHours = { from: number; to: number }

// Vehicle rental specific types
export type TBookingStatus = "pending" | "confirmed" | "cancelled" | "completed"
export type TEventType = "booking" | "maintenance" | "blocked" | "available" 