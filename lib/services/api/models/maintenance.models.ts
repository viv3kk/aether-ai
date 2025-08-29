/**
 * Maintenance task types enum
 */
export type MaintenanceTaskType = 
  | 'ESSENTIAL_TASK_OIL_CHANGE'
  | 'ESSENTIAL_TASK_TIRE_ROTATION'
  | 'ESSENTIAL_TASK_BRAKE_INSPECTION'
  | 'ESSENTIAL_TASK_BRAKE_PAD_REPLACEMENT'
  | 'ESSENTIAL_TASK_BATTERY_REPLACEMENT'
  | 'ESSENTIAL_TASK_AIR_FILTER_REPLACEMENT'
  | 'ESSENTIAL_TASK_CABIN_AIR_FILTER_REPLACEMENT'
  | 'ESSENTIAL_TASK_SPARK_PLUG_REPLACEMENT'
  | 'ESSENTIAL_TASK_COOLANT_FLUSH'
  | 'ESSENTIAL_TASK_TRANSMISSION_FLUID_CHANGE'
  | 'ESSENTIAL_TASK_POWER_STEERING_FLUID_CHANGE'
  | 'ESSENTIAL_TASK_BRAKE_FLUID_FLUSH'
  | 'TIRE_AND_SUSPENSION_TIRE_REPLACEMENT'
  | 'TIRE_AND_SUSPENSION_WHEEL_ALIGNMENT'
  | 'TIRE_AND_SUSPENSION_TIRE_BALANCING'
  | 'TIRE_AND_SUSPENSION_SUSPENSION_CHECK'
  | 'FLUID_AND_FILTERS_FUEL_FILTER_REPLACEMENT'
  | 'FLUID_AND_FILTERS_DIFFERENTIAL_FLUID_CHANGE'
  | 'FLUID_AND_FILTERS_WINDSHIELD_WASHER_FLUID_TOP_UP'
  | 'GENERAL_SERVICE_ANNUAL_INSPECTION'
  | 'GENERAL_SERVICE_MULTI_POINT_INSPECTION'
  | 'GENERAL_SERVICE_SCHEDULED_MAINTENANCE_30K_60K_90K'
  | 'OTHER_CHECK_ENGINE_LIGHT_DIAGNOSIS'
  | 'OTHER_VEHICLE_DETAIL_OR_CLEANING'
  | 'OTHER_SOFTWARE_OR_FIRMWARE_UPDATE'

/**
 * Maintenance status types
 */
export type MaintenanceStatus = 'OVERDUE' | 'DUE_SOON' | 'SCHEDULED' | 'COMPLETED'

import type { File } from './common.models'

// File interface imported from common.models.ts

/**
 * Request interface for creating or updating maintenance
 */
export interface CreateOrUpdateMaintenanceRequest {
  taskType: MaintenanceTaskType
  dueInMiles?: number
  dueInDays?: number
  lastCompletedAt?: string
  isRecurring?: boolean
  repeatEveryMiles?: number
  repeatEveryDays?: number
  lastOdometerReading?: number
  description?: string
  notes?: string
}

/**
 * Response interface for maintenance DTO
 */
export interface MaintenanceDTO {
  id: string
  vehicleId: string
  taskType: MaintenanceTaskType
  status: MaintenanceStatus
  dueInMiles?: number
  dueInDays?: number
  odometerAtService?: number
  isRecurring?: boolean
  repeatEveryMiles?: number
  repeatEveryDays?: number
  description?: string
  notes?: string
  createdBy: string
  updatedBy: string
  createdAt: string
  updatedAt: string
}

/**
 * Request interface for marking maintenance as completed
 */
export interface MarkMaintenanceAsCompletedRequest {
  maintenanceId: string
  odometerAtService?: number
  completedAt?: string
  serviceLocation?: string
  costInCents?: number
  receipt?: File
  notes?: string
  description?: string
}

/**
 * Response interface for maintenance record history
 */
export interface MaintenanceRecordDTO {
  id: string
  vehicleId: string
  taskType: string
  description?: string
  notes?: string
  serviceLocation?: string
  costInCents?: number
  receipt?: File
  createdAt: string
}

/**
 * Recurring task details interface
 */
export interface RecurringTaskDetails {
  taskType: MaintenanceTaskType
  repeatEveryDays?: number
  repeatEveryMiles?: number
}

/**
 * Task cost interface
 */
export interface TaskCost {
  taskType: MaintenanceTaskType
  cost: number
}

/**
 * Response interface for maintenance statistics
 */
export interface MaintenanceStatsDTO {
  currentOdometerReading?: number
  daysSinceLastOilChange?: number
  totalSpendCurrentYear?: number
  numberOfOverdueTasks?: number
  numberOfRecurringTasks?: number
  recurringTaskDetails?: RecurringTaskDetails[]
  totalSpendLast30Days?: number
  mostExpensiveTask?: TaskCost
  taskCostHistory?: TaskCost[]
}

/**
 * Response interface for maintenance list
 */
export interface MaintenanceListResponse {
  content: MaintenanceDTO[]
  totalElements: number
  totalPages: number
  first: boolean
  last: boolean
  size: number
  number: number
  numberOfElements: number
  empty: boolean
} 