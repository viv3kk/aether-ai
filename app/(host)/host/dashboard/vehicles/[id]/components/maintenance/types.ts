export interface Vehicle {
  id: string
  make: string
  model: string
  year: number
  vin: string
  currentMileage: number
  image?: string
}

export interface MaintenanceTask {
  id: string
  taskType: string
  vehicle: Vehicle
  dueInMiles: number | null
  dueInDays: number | null
  serviceLocation: string
  status: 'overdue' | 'due-soon' | 'scheduled' | 'completed'
  cost: number
  isRecurring: boolean
  recurringInterval: {
    miles: number
    days: number
  } | null
  dataSource: 'telematics' | 'manual'
  notes: string
  lastCompleted: Date | null
  scheduledDate?: Date
  receiptUrl?: string
}

export interface PredictiveAlert {
  id: string
  type: 'warning' | 'info'
  title: string
  description: string
  confidence: number
  estimatedDueInMiles: number
  estimatedDueInDays: number
  vehicle: Vehicle
} 