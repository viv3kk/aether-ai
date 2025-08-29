import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { getFirstImageUrl, isValidImageUrl } from './utils/image'

/**
 * Combine multiple class names with Tailwind CSS support
 * Uses clsx for conditional classes and tailwind-merge to resolve conflicts
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function toTitleCase(str: string): string {
  if (!str) {
    return ''
  }
  return str.replace(
    /\w\S*/g,
    (txt) => txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase()
  )
}

// Re-export image utilities for convenience
export { getFirstImageUrl, isValidImageUrl }
