/**
 * Image utility functions for handling image URLs and transformations
 */

const BASE_IMAGE_URL = process.env.NEXT_PUBLIC_BASE_IMAGE_URL || ''

/**
 * Constructs a complete image URL from a relative path
 * @param relativePath - The relative path of the image
 * @returns Complete image URL
 */
export function getImageUrl(relativePath: string): string {
  if (!relativePath) return ''
  
  // Handle cases where relativePath might already be a complete URL
  if (relativePath.startsWith('http://') || relativePath.startsWith('https://')) {
    return relativePath
  }
  
  // Remove leading slash if present to avoid double slashes
  const cleanPath = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath
  
  return `${BASE_IMAGE_URL}/${cleanPath}`
}

/**
 * Gets the first available image URL from an array of images
 * @param images - Array of image objects with optional relativePath property
 * @returns Complete image URL or empty string if no images available
 */
export function getFirstImageUrl(images: Array<{ relativePath?: string }> | undefined): string {
  if (!images || images.length === 0) return ''
  
  const firstImage = images[0]
  if (!firstImage.relativePath) return ''
  
  return getImageUrl(firstImage.relativePath)
}

/**
 * Gets a vehicle image URL with fallback handling
 * @param images - Array of vehicle image objects
 * @param fallbackUrl - Optional fallback URL if no images available
 * @returns Complete image URL or fallback URL
 */
export function getVehicleImageUrl(
  images: Array<{ relativePath?: string }> | undefined, 
  fallbackUrl?: string
): string {
  const imageUrl = getFirstImageUrl(images)
  return imageUrl || fallbackUrl || ''
}

/**
 * Checks if an image URL is valid (not empty and properly formatted)
 * @param imageUrl - The image URL to validate
 * @returns True if the URL appears valid
 */
export function isValidImageUrl(imageUrl: string): boolean {
  return Boolean(imageUrl && imageUrl.trim().length > 0)
} 