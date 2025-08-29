'use client'

import { useMutation } from '@tanstack/react-query'
import { fileUploadService } from '@/lib/services/api/services'
import { FileUploadResponse } from '@/lib/services/api/endpoints'

// Define query keys
export const FILE_UPLOAD_QUERY_KEYS = {
  upload: ['file', 'upload']
}

/**
 * Hook for file uploads using React Query
 * Provides mutations for single and multiple file uploads
 */
export function useFileUpload() {
  // Single file upload mutation
  const uploadMutation = useMutation({
    mutationFn: ({ file, fileType }: { file: File, fileType: string }) => {
      return fileUploadService.uploadFile(file, fileType)
    }
  })

  // Multiple file upload mutation
  const uploadMultipleMutation = useMutation({
    mutationFn: ({ files, fileType }: { files: File[], fileType: string }) => {
      return fileUploadService.uploadMultipleFiles(files, fileType)
    }
  })

  // Memoized helper functions
  const uploadVehicleImage = async (file: File): Promise<FileUploadResponse> => {
    console.log('uploadVehicleImage called with file:', file.name);
    return uploadMutation.mutateAsync({ 
      file, 
      fileType: 'VEHICLE_IMAGE'
    })
  }

  const uploadMultipleVehicleImages = async (files: File[]): Promise<FileUploadResponse[]> => {
    return uploadMultipleMutation.mutateAsync({ 
      files, 
      fileType: 'VEHICLE_IMAGE' 
    })
  }

  return {
    // Upload mutations
    uploadFile: uploadMutation.mutateAsync,
    uploadMultipleFiles: uploadMultipleMutation.mutateAsync,
    
    // Helper functions with predefined file types
    uploadVehicleImage,
    uploadMultipleVehicleImages,
    
    // Status
    isUploading: uploadMutation.isPending || uploadMultipleMutation.isPending,
    
    // Errors
    uploadError: uploadMutation.error,
    multiUploadError: uploadMultipleMutation.error
  }
} 