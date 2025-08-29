import { z } from 'zod'

// Skip strict license plate validation for dev/qa environments
export const isDev = process.env.NODE_ENV === 'development' || process.env.NEXT_PUBLIC_APP_ENV === 'qa'

// License plate validation patterns for US states
export const licensePlatePatterns: Record<string, RegExp> = {
  // Standard pattern for most states (alphanumeric characters)
  default: /^[A-Z0-9]{1,8}$/,
  // State-specific patterns
  CA: /^[0-9A-Z]{1,7}$/,
  TX: /^[A-Z0-9]{5,7}$/,
  NY: /^[A-Z0-9]{3,8}$/,
  FL: /^[A-Z0-9]{1,7}$/
}

/**
 * Creates a Zod schema for vehicle details form validation
 * Uses different validation rules based on environment and selected state
 * 
 * @param state The selected US state code
 * @returns Zod schema for the vehicle details form
 */
export const createVehicleDetailsSchema = (state: string) => {
  // In dev/qa mode, only validate that license plate is not empty
  if (isDev) {
    return z.object({
      licensePlateNumber: z.string().min(1, 'License plate is required'),
      licensePlateState: z.string().min(1, 'State is required'),
      description: z.string().optional()
    })
  }
  
  // For production, use the stricter validation patterns
  // Get pattern based on selected state or use default
  const pattern = state && Object.prototype.hasOwnProperty.call(licensePlatePatterns, state)
    ? licensePlatePatterns[state]
    : licensePlatePatterns.default

  return z.object({
    licensePlateNumber: z.string()
      .min(1, 'License plate is required')
      .max(12, 'License plate must be 12 characters or less')
      .regex(pattern, `Invalid license plate format for ${state || 'selected state'}`),
    licensePlateState: z.string().min(1, 'State is required'),
    description: z.string().optional()
  })
}

/**
 * Interface for vehicle details form data
 */
export interface VehicleDetailsFormData {
  licensePlateNumber: string
  licensePlateState: string
  description: string
} 